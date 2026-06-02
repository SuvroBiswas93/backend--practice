import { prisma } from '@/lib/prisma';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';

export const createReservation = async (data: CreateReservationInput) => {
    return prisma.reservation.create({
        data: {
            outletId: data.outletId,
            tableId: data.tableId ?? null,
            customerName: data.customerName,
            phone: data.phone,
            reservationTime: new Date(data.reservationTime),
            guestCount: data.guestCount,
            status: 'PENDING',
            notes: data.notes ?? null,
        },
    });
};

export const getReservationsByOutlet = async (outletId: string) => {
    return prisma.reservation.findMany({
        where: { outletId },
        include: {
            table: { select: { id: true, tableNumber: true, capacity: true } },
        },
        orderBy: { reservationTime: 'asc' },
    });
};

export const getReservationById = async (reservationId: string) => {
    return prisma.reservation.findUnique({
        where: { id: reservationId },
        include: {
            table: true,
        },
    });
};

export const updateReservation = async (reservationId: string, data: UpdateReservationInput) => {
    const reservation = await prisma.reservation.findUnique({ where: { id: reservationId } });
    if (!reservation) throw new Error('Reservation not found');

    return prisma.reservation.update({
        where: { id: reservationId },
        data: {
            ...(data.tableId !== undefined && { tableId: data.tableId }),
            ...(data.customerName !== undefined && { customerName: data.customerName }),
            ...(data.phone !== undefined && { phone: data.phone }),
            ...(data.reservationTime !== undefined && { reservationTime: new Date(data.reservationTime) }),
            ...(data.guestCount !== undefined && { guestCount: data.guestCount }),
            ...(data.status !== undefined && { status: data.status as any }),
            ...(data.notes !== undefined && { notes: data.notes }),
        },
    });
};
