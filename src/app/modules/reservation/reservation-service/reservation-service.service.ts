import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import type { CreateReservationServiceInput, ReservationServiceListQuery, UpdateReservationServiceInput } from './reservation-service.interface';

// ─── Shared include block for full reservation service details ─────────────────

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

// ─── Get All Reservation Services ─────────────────────────────────────────────

 const getReservationServices = async (query: ReservationServiceListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.ReservationServiceWhereInput = {
        ...(query.reservationId && { reservationId: query.reservationId }),
        ...(query.serviceId && { serviceId: query.serviceId }),
        ...(query.search && {
            OR: [
                { serviceName: { contains: query.search, mode: 'insensitive' } },
            ],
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

// ─── Get Reservation Service by ID ────────────────────────────────────────────

 const getReservationServiceById = async (serviceId: string) => {
    return prisma.reservationService.findUnique({
        where: { id: serviceId },
        include: reservationServiceInclude,
    });
};

// ─── Create Reservation Service ────────────────────────────────────────────────

 const createReservationService = async (data: CreateReservationServiceInput) => {
    // Verify reservation exists
    const reservation = await prisma.reservation.findUnique({
        where: { id: data.reservationId },
        select: { id: true, status: true },
    });

    if (!reservation) {
        throw new Error('Reservation not found');
    }

    // If serviceId is provided, verify hotel service exists
    if (data.serviceId) {
        const hotelService = await prisma.hotelService.findUnique({
            where: { id: data.serviceId },
            select: { id: true },
        });

        if (!hotelService) {
            throw new Error('Hotel service not found');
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

// ─── Update Reservation Service ────────────────────────────────────────────────

 const updateReservationService = async (serviceId: string, data: UpdateReservationServiceInput) => {
    const service = await prisma.reservationService.findUnique({
        where: { id: serviceId },
        select: { id: true },
    });

    if (!service) {
        throw new Error('Reservation service not found');
    }

    // If serviceId is being updated, verify hotel service exists
    if (data.serviceId) {
        const hotelService = await prisma.hotelService.findUnique({
            where: { id: data.serviceId },
            select: { id: true },
        });

        if (!hotelService) {
            throw new Error('Hotel service not found');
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

// ─── Delete Reservation Service ────────────────────────────────────────────────

 const deleteReservationService = async (serviceId: string) => {
    const service = await prisma.reservationService.findUnique({
        where: { id: serviceId },
        select: { id: true },
    });

    if (!service) {
        throw new Error('Reservation service not found');
    }

    await prisma.reservationService.delete({
        where: { id: serviceId },
    });
};

// ─── Service Object ───────────────────────────────────────────────────────────

export const reservationServiceService = {
    getReservationServices,
    getReservationServiceById,
    createReservationService,
    updateReservationService,
    deleteReservationService,
};
