import { prisma } from '@db';
import type { CreateEventTypeInput, EventTypeListQuery, UpdateEventTypeInput } from './event-type.interface';
import { AppError } from '@utils';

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
    const existing = await prisma.eventType.findFirst({
        where: {
            hotelId,
            name,
            ...(excludeId && { NOT: { id: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Event type with this name already exists for this hotel');
    }
};

export const createEventType = async (data: CreateEventTypeInput) => {
    await ensureHotelExists(data.hotelId);
    await ensureUniqueName(data.hotelId, data.name);

    return prisma.eventType.create({
        data: {
            hotelId: data.hotelId,
            name: data.name,
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
            createdAt: true,
        },
    });
};

export const getEventTypes = async (query: EventTypeListQuery) => {
    return prisma.eventType.findMany({
        where: {
            ...(query.hotelId && { hotelId: query.hotelId }),
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
            createdAt: true,
        },
        orderBy: { name: 'asc' },
    });
};

export const getEventTypeById = async (id: string) => {
    const eventType = await prisma.eventType.findUnique({
        where: { id },
        select: {
            id: true,
            hotelId: true,
            name: true,
            createdAt: true,
        },
    });

    if (!eventType) {
        throw new AppError(404, 'Event type not found');
    }

    return eventType;
};

export const updateEventType = async (id: string, data: UpdateEventTypeInput) => {
    let eventType = await getEventTypeById(id);

    if (data.name) {
        await ensureUniqueName(eventType.hotelId, data.name, id);
    }

    eventType = await prisma.eventType.update({
        where: { id },
        data: {
            ...(data.name && { name: data.name }),
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
            createdAt: true,
        },
    });

    return eventType;
};

export const deleteEventType = async (id: string) => {
    await getEventTypeById(id);

    return prisma.eventType.delete({
        where: { id },
    });
};

export const eventTypeService = {
    createEventType,
    getEventTypes,
    getEventTypeById,
    updateEventType,
    deleteEventType,
};
