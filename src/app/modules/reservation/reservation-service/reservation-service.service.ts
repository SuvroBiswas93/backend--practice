import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import type { CreateReservationServiceInput, ReservationServiceListQuery, UpdateReservationServiceInput } from './reservation-service.interface';

const reservationServiceInclude = {
    reservation: {
        select: {
            id: true,
            status: true,
            guest: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
        },
    },
    hotelService: {
        select: {
            id: true,
            name: true,
            category: true,
        },
    },
} satisfies Prisma.ReservationServiceInclude;

const assertReservationServiceBelongsToHotel = async (serviceId: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.reservationService.findUnique({
            where: { id: serviceId },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Reservation service not found');
        return exists;
    }

    const service = await prisma.reservationService.findFirst({
        where: {
            id: serviceId,
            reservation: {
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
        },
        select: { id: true },
    });

    if (!service) {
        throw new AppError(404, 'Reservation service not found');
    }

    return service;
};

const getReservationServices = async (hotelId: string | null, query: ReservationServiceListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.ReservationServiceWhereInput = {
        ...(hotelId && {
            reservation: {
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
        }),
        ...(query.reservationId && { reservationId: query.reservationId }),
        ...(query.serviceId && { serviceId: query.serviceId }),
        ...(query.search && {
            OR: [{ serviceName: { contains: query.search, mode: 'insensitive' } }],
        }),
    };

    const [services, total] = await Promise.all([
        prisma.reservationService.findMany({
            where: whereConditions,
            include: reservationServiceInclude,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.reservationService.count({ where: whereConditions }),
    ]);

    return {
        data: services,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

const getReservationServiceById = async (serviceId: string, hotelId: string | null) => {
    await assertReservationServiceBelongsToHotel(serviceId, hotelId);

    return prisma.reservationService.findUnique({
        where: { id: serviceId },
        include: reservationServiceInclude,
    });
};

const createReservationService = async (hotelId: string, data: CreateReservationServiceInput) => {
    const reservation = await prisma.reservation.findFirst({
        where: {
            id: data.reservationId,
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
        select: { id: true, status: true },
    });

    if (!reservation) {
        throw new AppError(404, 'Reservation not found');
    }

    if (data.serviceId) {
        const hotelService = await prisma.hotelService.findUnique({
            where: { id: data.serviceId },
            select: { id: true },
        });

        if (!hotelService) {
            throw new AppError(404, 'Hotel service not found');
        }
    }

    return prisma.reservationService.create({
        data: {
            reservationId: data.reservationId,
            serviceId: data.serviceId,
            serviceName: data.serviceName,
            quantity: data.quantity,
            unitPrice: data.unitPrice,
            totalPrice: data.totalPrice,
        },
        include: reservationServiceInclude,
    });
};

const updateReservationService = async (serviceId: string, hotelId: string | null, data: UpdateReservationServiceInput) => {
    await assertReservationServiceBelongsToHotel(serviceId, hotelId);

    const service = await prisma.reservationService.findUnique({
        where: { id: serviceId },
        select: { id: true },
    });

    if (!service) {
        throw new AppError(404, 'Reservation service not found');
    }

    if (data.serviceId) {
        const hotelService = await prisma.hotelService.findUnique({
            where: { id: data.serviceId },
            select: { id: true },
        });

        if (!hotelService) {
            throw new AppError(404, 'Hotel service not found');
        }
    }

    const updateData: Prisma.ReservationServiceUncheckedUpdateInput = {
        ...(data.serviceId !== undefined && { serviceId: data.serviceId }),
        ...(data.serviceName !== undefined && { serviceName: data.serviceName }),
        ...(data.quantity !== undefined && { quantity: data.quantity }),
        ...(data.unitPrice !== undefined && { unitPrice: data.unitPrice }),
        ...(data.totalPrice !== undefined && { totalPrice: data.totalPrice }),
    };

    return prisma.reservationService.update({
        where: { id: serviceId },
        data: updateData,
        include: reservationServiceInclude,
    });
};

const deleteReservationService = async (serviceId: string, hotelId: string | null) => {
    await assertReservationServiceBelongsToHotel(serviceId, hotelId);

    const service = await prisma.reservationService.findUnique({
        where: { id: serviceId },
        select: { id: true },
    });

    if (!service) {
        throw new AppError(404, 'Reservation service not found');
    }

    await prisma.reservationService.delete({
        where: { id: serviceId },
    });
};

export const reservationServiceService = {
    getReservationServices,
    getReservationServiceById,
    createReservationService,
    updateReservationService,
    deleteReservationService,
};
