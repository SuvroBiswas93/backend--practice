import { prisma } from '@db';
import { AppError } from '@utils';
import type { CreateEventStatusInput, EventStatusListQuery, UpdateEventStatusInput } from './event-status.interface';

const ensureHotelExists = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }
};

const ensureUniqueName = async (hotelId: string, name: string, excludeId?: string) => {
    const existing = await prisma.eventStatus.findFirst({
        where: {
            hotelId,
            name,
            ...(excludeId && { NOT: { id: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Event status with this name already exists for this hotel');
    }
};

export const createEventStatus = async (data: CreateEventStatusInput) => {
    await ensureHotelExists(data.hotelId);
    await ensureUniqueName(data.hotelId, data.name);

    return prisma.eventStatus.create({
        data: {
            hotelId: data.hotelId,
            name: data.name,
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
        },
    });
};

export const getEventStatuses = async (query: EventStatusListQuery) => {
    console.log('🚀 ~ getEventStatuses ~ query:', query);

    return prisma.eventStatus.findMany({
        where: {
            ...(query.hotelId && { hotelId: query.hotelId }),
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
        },
        orderBy: { name: 'asc' },
    });
};

export const getEventStatusById = async (id: string) => {
    const eventStatus = await prisma.eventStatus.findUnique({
        where: { id },
        select: {
            id: true,
            hotelId: true,
            name: true,
        },
    });

    if (!eventStatus) {
        throw new AppError(404, 'Event status not found');
    }

    return eventStatus;
};

export const updateEventStatus = async (id: string, data: UpdateEventStatusInput) => {
    let eventStatus = await getEventStatusById(id);

    if (data.name) {
        await ensureUniqueName(eventStatus.hotelId, data.name, id);
    }

    eventStatus = await prisma.eventStatus.update({
        where: { id },
        data: {
            ...(data.name && { name: data.name }),
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
        },
    });

    return eventStatus;
};

export const deleteEventStatus = async (id: string) => {
    await getEventStatusById(id);

    return prisma.eventStatus.delete({
        where: { id },
    });
};

export const eventStatusService = {
    createEventStatus,
    getEventStatuses,
    getEventStatusById,
    updateEventStatus,
    deleteEventStatus,
};
