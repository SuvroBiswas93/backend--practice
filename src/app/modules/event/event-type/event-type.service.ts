import { prisma } from '@db';
import type { CreateEventTypeInput, EventTypeListQuery, UpdateEventTypeInput } from './event-type.interface';
import { AppError } from '@utils';

const ensureUniqueName = async (hotelId: string | null, name: string, excludeId?: string) => {
    const existing = await prisma.eventType.findFirst({
        where: {
            ...(hotelId && { hotelId }),
            name,
            ...(excludeId && { NOT: { id: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Event type with this name already exists' + (hotelId ? ' for this hotel' : ''));
    }
};

const assertTypeBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.eventType.findUnique({
            where: { id },
            select: {
                id: true,
                hotelId: true,
                name: true,
                createdAt: true,
            },
        });
        if (!exists) throw new AppError(404, 'Event type not found');
        return exists;
    }

    const eventType = await prisma.eventType.findFirst({
        where: { id, hotelId },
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

export const createEventType = async (hotelId: string, data: CreateEventTypeInput) => {
    await ensureUniqueName(hotelId, data.name);

    return prisma.eventType.create({
        data: {
            hotelId,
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

export const getEventTypes = async (hotelId: string | null, query: EventTypeListQuery) => {
    return prisma.eventType.findMany({
        where: {
            ...(hotelId && { hotelId }),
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

export const getEventTypeById = async (id: string, hotelId: string | null) => {
    return assertTypeBelongsToHotel(id, hotelId);
};

export const updateEventType = async (id: string, hotelId: string | null, data: UpdateEventTypeInput) => {
    let eventType = await assertTypeBelongsToHotel(id, hotelId);

    if (data.name) {
        await ensureUniqueName(hotelId, data.name, id);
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

export const deleteEventType = async (id: string, hotelId: string | null) => {
    await assertTypeBelongsToHotel(id, hotelId);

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
