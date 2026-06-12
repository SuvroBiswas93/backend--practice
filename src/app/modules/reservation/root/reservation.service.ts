import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import type { ReservationListQuery, UpdateReservationInput, UpdateReservationStatusInput } from './reservation.interface';

const reservationInclude = {
    guest: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            nationality: true,
        },
    },
    reservationRooms: {
        include: {
            room: {
                select: {
                    id: true,
                    number: true,
                    floor: true,
                    roomType: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    },
    children: true,
    currency: true,
    payments: {
        select: {
            id: true,
            amount: true,
            currency: true,
            paymentStatus: true,
            createdAt: true,
        },
    },
    services: {
        include: {
            hotelService: {
                select: {
                    id: true,
                    name: true,
                    category: true,
                },
            },
        },
    },
    couponCode: {
        select: {
            id: true,
        },
    },
} satisfies Prisma.ReservationInclude;

const assertReservationBelongsToHotel = async (reservationId: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.reservation.findFirst({
            where: { id: reservationId, deletedAt: null },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Reservation not found');
        return exists;
    }

    const reservation = await prisma.reservation.findFirst({
        where: {
            id: reservationId,
            deletedAt: null,
            reservationRooms: {
                some: {
                    room: {
                        roomType: {
                            hotelId,
                        },
                    },
                },
            },
        },
        select: { id: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    return reservation;
};

export const getReservations = async (hotelId: string | null, query: ReservationListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.ReservationWhereInput = {
        deletedAt: null,
        ...(hotelId && {
            reservationRooms: {
                some: {
                    room: {
                        roomType: {
                            hotelId,
                        },
                    },
                },
            },
        }),
        ...(query.guestId && { guestId: query.guestId }),
        ...(query.status && { status: query.status }),
        ...(query.search && {
            OR: [
                { guest: { firstName: { contains: query.search, mode: 'insensitive' } } },
                { guest: { lastName: { contains: query.search, mode: 'insensitive' } } },
                { guest: { email: { contains: query.search, mode: 'insensitive' } } },
                { status: { contains: query.search, mode: 'insensitive' } },
            ],
        }),
    };

    const [reservations, total] = await Promise.all([
        prisma.reservation.findMany({
            where: whereConditions,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.reservation.count({ where: whereConditions }),
    ]);

    return {
        data: reservations,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getReservationById = async (reservationId: string, hotelId: string | null) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    return prisma.reservation.findFirst({
        where: {
            id: reservationId,
            deletedAt: null,
        },
        include: reservationInclude,
    });
};

export const updateReservation = async (reservationId: string, hotelId: string | null, data: UpdateReservationInput) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    if (['CANCELLED', 'CHECKED_OUT', 'REFUNDED', 'NO_SHOW'].includes(reservation.status)) {
        throw new AppError(400, `Cannot update a reservation with status "${reservation.status}"`);
    }

    const updateData: Prisma.ReservationUpdateInput = {
        ...(data.roomId !== undefined && { roomId: data.roomId }),
        ...(data.guestId !== undefined && { guestId: data.guestId }),
        ...(data.childrenId !== undefined && { childrenId: data.childrenId }),
        ...(data.guestCount !== undefined && { guestCount: data.guestCount }),
        ...(data.discountAmount !== undefined && { discountAmount: data.discountAmount }),
        ...(data.specialRequests !== undefined && { specialRequests: data.specialRequests }),
        ...(data.subtotal !== undefined && { subtotal: data.subtotal }),
        ...(data.couponCodeId !== undefined && { couponCodeId: data.couponCodeId }),
        ...(data.totalPrice !== undefined && { totalPrice: data.totalPrice }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.paymentId !== undefined && { paymentId: data.paymentId }),
        ...(data.paymentType !== undefined && { paymentType: data.paymentType }),
        ...(data.cancelledAt !== undefined && { cancelledAt: new Date(data.cancelledAt) }),
        ...(data.currencyId !== undefined && { currencyId: data.currencyId }),
        ...(data.cancelledByUserId !== undefined && { cancelledByUserId: data.cancelledByUserId }),
        ...(data.cancellationReason !== undefined && { cancellationReason: data.cancellationReason }),

        ...(data.guest && {
            guest: {
                update: {
                    ...(data.guest.firstName !== undefined && { firstName: data.guest.firstName }),
                    ...(data.guest.lastName !== undefined && { lastName: data.guest.lastName }),
                    ...(data.guest.email !== undefined && { email: data.guest.email }),
                    ...(data.guest.phone !== undefined && { phone: data.guest.phone }),
                    ...(data.guest.nationality !== undefined && { nationality: data.guest.nationality }),
                },
            },
        }),
        ...(data.reservationRooms &&
            data.reservationRooms.length > 0 && {
                reservationRooms: {
                    update: data.reservationRooms.map((r) => ({
                        where: { id: r.id },
                        data: {
                            ...(r.pricePerNight !== undefined && { pricePerNight: r.pricePerNight }),
                            ...(r.adults !== undefined && { adults: r.adults }),
                            ...(r.children !== undefined && { children: r.children }),
                        },
                    })),
                },
            }),
        ...(data.children &&
            data.children.length > 0 && {
                children: {
                    update: data.children.map((c) => ({
                        where: { id: c.id },
                        data: {
                            ...(c.childrenCount !== undefined && { childrenCount: c.childrenCount }),
                            ...(c.childrenAge !== undefined && { childrenAge: c.childrenAge }),
                        },
                    })),
                },
            }),
        ...(data.currency && {
            currency: {
                update: {
                    ...(data.currency.currencyType !== undefined && { currencyType: data.currency.currencyType }),
                    ...(data.currency.currency !== undefined && { currency: data.currency.currency }),
                },
            },
        }),
        ...(data.payment && {
            payment: {
                update: {
                    ...(data.payment.amount !== undefined && { amount: data.payment.amount }),
                    ...(data.payment.currency !== undefined && { currency: data.payment.currency }),
                    ...(data.payment.status !== undefined && { status: data.payment.status }),
                },
            },
        }),
        ...(data.services &&
            data.services.length > 0 && {
                services: {
                    update: data.services.map((s) => ({
                        where: { id: s.id },
                        data: {
                            ...(s.serviceName !== undefined && { serviceName: s.serviceName }),
                            ...(s.quantity !== undefined && { quantity: s.quantity }),
                            ...(s.unitPrice !== undefined && { unitPrice: s.unitPrice }),
                            ...(s.totalPrice !== undefined && { totalPrice: s.totalPrice }),
                        },
                    })),
                },
            }),
    };

    return prisma.reservation.update({
        where: { id: reservationId },
        data: updateData,
        include: reservationInclude,
    });
};

export const updateReservationStatus = async (reservationId: string, hotelId: string | null, data: UpdateReservationStatusInput) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    const terminalStatuses = ['CANCELLED', 'CHECKED_OUT', 'REFUNDED', 'NO_SHOW'];
    if (terminalStatuses.includes(reservation.status)) {
        throw new AppError(400, `Cannot change status from "${reservation.status}"`);
    }

    const isCancellation = data.status === 'CANCELLED';

    if (isCancellation && !data.cancellationReason) {
        throw new AppError(400, 'Cancellation reason is required when cancelling a reservation');
    }

    return prisma.reservation.update({
        where: { id: reservationId },
        data: {
            status: data.status,
            ...(isCancellation && {
                cancelledAt: data.cancelledAt ? new Date(data.cancelledAt) : new Date(),
                cancelledByUserId: data.cancelledByUserId,
                cancellationReason: data.cancellationReason,
            }),
        },
        include: reservationInclude,
    });
};

export const deleteReservation = async (reservationId: string, hotelId: string | null) => {
    await assertReservationBelongsToHotel(reservationId, hotelId);

    const reservation = await prisma.reservation.findFirst({
        where: { id: reservationId, deletedAt: null },
        select: { id: true, status: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    if (reservation.status === 'CHECKED_IN') {
        throw new AppError(400, 'Cannot delete a reservation that is currently checked in');
    }

    await prisma.reservation.update({
        where: { id: reservationId },
        data: { deletedAt: new Date() },
    });
};

export const reservationService = {
    getReservations,
    getReservationById,
    updateReservation,
    updateReservationStatus,
    deleteReservation,
};
