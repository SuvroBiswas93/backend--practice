import { prisma } from '@/lib/prisma';
import type { CreateReservationInput, UpdateReservationInput } from './reservation.interface';

export const createReservation = async (data: CreateReservationInput) => {
    return prisma.tableReservation.create({
        data: {
            tableId: data.tableId ?? null,
            customerName: data.customerName,
            phone: data.phone,
            reservationTime: new Date(data.reservationTime),
            guestCount: data.guestCount,
            status: 'PENDING',
        },
    });
};

export const getReservations = async () => {
    return prisma.tableReservation.findMany({
        include: {
            table: { select: { id: true, tableNumber: true, capacity: true } },
        },
        orderBy: { reservationTime: 'asc' },
    });
};

export const getReservationById = async (reservationId: string) => {
    return prisma.tableReservation.findUnique({
        where: { id: reservationId },
        include: {
            table: true,
        },
    });
};

export const updateReservation = async (reservationId: string, data: UpdateReservationInput) => {
    const reservation = await prisma.tableReservation.findUnique({ where: { id: reservationId } });
    if (!reservation) throw new Error('Reservation not found');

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

export const deleteReservation = async (reservationId: string) => {
    const reservation = await prisma.tableReservation.findUnique({ where: { id: reservationId } });
    if (!reservation) throw new Error('Reservation not found');

    return prisma.tableReservation.delete({
        where: { id: reservationId },
    });
};

