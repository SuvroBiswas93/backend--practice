import { prisma } from '@/lib/prisma';
import { AppError } from '@utils';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';

const assertReservationBelongsToHotel = async (reservationId: string, hotelId: string | null) => {
    if (!hotelId) {
        const reservation = await prisma.tableReservation.findUnique({
            where: { id: reservationId },
            select: { id: true },
        });
        if (!reservation) {
            throw new AppError(404, 'Reservation not found');
        }
        return reservation;
    }

    const reservation = await prisma.tableReservation.findFirst({
        where: { id: reservationId, hotelId },
        select: { id: true },
    });
    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }
    return reservation;
};

export const createReservation = async (hotelId: string, data: CreateReservationInput) => {
    return prisma.tableReservation.create({
        data: {
            hotelId,
            tableId: data.tableId ?? null,
            customerName: data.customerName,
            phone: data.phone,
            reservationTime: new Date(data.reservationTime),
            guestCount: data.guestCount,
            status: 'PENDING',
        },
    });
};

export const getReservations = async (hotelId: string | null) => {
    return prisma.tableReservation.findMany({
        where: {
            ...(hotelId && { hotelId }),
        },
        include: {
            table: { select: { id: true, tableNumber: true, capacity: true } },
        },
        orderBy: { reservationTime: 'asc' },
    });
};

export const getReservationById = async (reservationId: string, hotelId: string | null) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    return prisma.tableReservation.findUnique({
        where: { id: reservationId },
        include: {
            table: true,
        },
    });
};

export const updateReservation = async (reservationId: string, hotelId: string | null, data: UpdateReservationInput) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    return prisma.tableReservation.update({
        where: { id: reservationId },
        data: {
            ...(data.tableId !== undefined && { tableId: data.tableId }),
            ...(data.customerName !== undefined && { customerName: data.customerName }),
            ...(data.phone !== undefined && { phone: data.phone }),
            ...(data.reservationTime !== undefined && { reservationTime: new Date(data.reservationTime) }),
            ...(data.guestCount !== undefined && { guestCount: data.guestCount }),
            ...(data.status !== undefined && { status: data.status as any }),
        },
    });
};

export const deleteReservation = async (reservationId: string, hotelId: string | null) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    return prisma.tableReservation.delete({
        where: { id: reservationId },
    });
};
