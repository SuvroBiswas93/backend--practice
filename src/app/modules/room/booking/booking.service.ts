// ─── Guest reservation flow ─────────────────────────────────────────────────
// Mounted at /rooms/reserve/* (public). Creates a PENDING reservation,
// holds the room via RoomAvailability BOOKED rows, and returns a paymentId.
// The guest then calls POST /payments/init/:paymentId to get the gateway URL.
// On success, reservationService.confirm() marks the reservation CONFIRMED.
// On cancel, the held rows + guest data are cleaned up.

import { prisma } from '@/lib/prisma';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';
import { generateNightDates } from '@modules/room/availability/availability.service';
import type { CreateReservationInput, ReservationCreatedResponse, InitGatewayResponse } from './booking.interface';
import { paymentService } from '@modules/payment/payment.service';

// ─── Create reservation + hold room ──────────────────────────────────────────

export async function createReservation(input: CreateReservationInput): Promise<ReservationCreatedResponse> {
    // verify room exists and belongs to the requested hotel
    const room = await prisma.room.findUnique({
        where: { id: input.roomId },
        include: { roomType: { select: { hotelId: true } } },
    });
    if (!room) throw new AppError(StatusCodes.NOT_FOUND, 'Room not found');
    if (room.roomType.hotelId !== input.hotelId) throw new AppError(StatusCodes.BAD_REQUEST, 'Room does not belong to this hotel');

    const nights = generateNightDates(input.checkIn, input.checkOut);

    // conflict check — any existing BOOKED / BLOCKED / MAINTENANCE row in the range?
    const conflicts = await prisma.roomAvailability.findMany({
        where: {
            roomId: input.roomId,
            date: { in: nights },
            status: { in: ['BOOKED', 'BLOCKED', 'MAINTENANCE'] },
        },
    });
    if (conflicts.length) throw new AppError(StatusCodes.CONFLICT, 'Room is not available for the selected dates');

    const totalPrice = input.pricePerNight * nights.length;

    // find-or-create guest by email
    const existingGuest = await prisma.guest.findFirst({ where: { email: input.guest.email } });
    const guestId = existingGuest?.id ?? (await prisma.guest.create({ data: { ...input.guest } })).id;

    // atomic: reservation + reservationRooms + availability hold + payment
    const result = await prisma.$transaction(async (tx) => {
        const reservation = await tx.reservation.create({
            data: {
                guestId,
                roomId: input.roomId,
                guestCount: input.guestCount,
                specialRequests: input.specialRequests,
                subtotal: totalPrice,
                totalPrice,
                paymentType: 'SSLCOMMERZ',
                status: 'PENDING',
                paymentStatus: 'PENDING',
            },
        });

        await tx.reservationRoom.create({
            data: {
                reservationId: reservation.id,
                roomId: input.roomId,
                pricePerNight: input.pricePerNight,
                adults: input.guestCount,
                children: 0,
            },
        });

        // hold the room — one row per night
        await tx.roomAvailability.createMany({
            data: nights.map((date) => ({
                roomId: input.roomId,
                date,
                status: 'BOOKED' as const,
                reason: `Held for ${reservation.id}`,
            })),
        });

        const payment = await tx.payment.create({
            data: {
                reservationId: reservation.id,
                amount: totalPrice,
                currency: input.currency,
                status: 'PENDING',
            },
        });

        return { reservationId: reservation.id, paymentId: payment.id };
    });

    return result;
}

// ─── Init gateway URL (thin wrapper around existing paymentService.initPayment) ──

export async function initReservationPayment(reservationId: string): Promise<InitGatewayResponse> {
    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true, payments: { select: { id: true, status: true } } },
    });
    if (!reservation) throw new AppError(StatusCodes.NOT_FOUND, 'Reservation not found');
    if (reservation.status !== 'PENDING') throw new AppError(StatusCodes.BAD_REQUEST, 'Reservation is not pending');

    const pendingPayment = reservation.payments.find((p) => p.status === 'PENDING');
    if (!pendingPayment) throw new AppError(StatusCodes.NOT_FOUND, 'No pending payment found for this reservation');

    const url = await paymentService.initPayment(pendingPayment.id);
    return { url };
}

// ─── Cancel reservation + release hold + delete guest data ────────────────────

export async function cancelReservation(reservationId: string): Promise<void> {
    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true, guestId: true, payments: { select: { id: true } }, reservationRooms: { select: { roomId: true } } },
    });
    if (!reservation) throw new AppError(StatusCodes.NOT_FOUND, 'Reservation not found');
    if (reservation.status !== 'PENDING') throw new AppError(StatusCodes.CONFLICT, 'Only pending reservations can be cancelled');

    await prisma.$transaction(async (tx) => {
        // release held RoomAvailability rows for each room in this reservation
        for (const rr of reservation.reservationRooms) {
            await tx.roomAvailability.deleteMany({
                where: { roomId: rr.roomId, reason: { contains: reservationId } },
            });
        }

        // delete payment records
        for (const p of reservation.payments) {
            await tx.payment.delete({ where: { id: p.id } });
        }

        // delete reservationRooms
        await tx.reservationRoom.deleteMany({ where: { reservationId } });

        // soft-delete the reservation
        await tx.reservation.update({
            where: { id: reservationId },
            data: { status: 'CANCELLED', deletedAt: new Date(), cancellationReason: 'Guest cancelled' },
        });

        // delete guest if no other active reservations remain
        const otherReservations = await tx.reservation.count({
            where: { guestId: reservation.guestId, deletedAt: null, id: { not: reservationId } },
        });
        if (otherReservations === 0) {
            await tx.guest.delete({ where: { id: reservation.guestId } });
        }
    });
}

// ─── Confirm reservation (called from reservationService.confirm) ─────────────

export async function confirmReservation(reservationId: string): Promise<void> {
    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true },
    });
    if (!reservation) throw new AppError(StatusCodes.NOT_FOUND, 'Reservation not found');
    if (reservation.status === 'CONFIRMED') return; // idempotent

    // mark reservation confirmed
    await prisma.reservation.update({
        where: { id: reservationId },
        data: { status: 'CONFIRMED', paymentStatus: 'PAID' },
    });

    // update held availability rows — keep status BOOKED, just clean the reason
    await prisma.roomAvailability.updateMany({
        where: { reason: { contains: reservationId } },
        data: { reason: `Reservation ${reservationId}` },
    });
}
