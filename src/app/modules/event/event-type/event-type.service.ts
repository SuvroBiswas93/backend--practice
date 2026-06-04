import { prisma } from '@/lib/prisma';
import type { CreateEventTypeInput, EventTypeListQuery, UpdateEventTypeInput } from './event-type.interface';
import { AppError } from '@/app/utils/errors/AppError';

const ensureUniqueName = async (name: string, excludeId?: string) => {
    const existing = await prisma.eventType.findUnique({
        where: { name },
        select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
        throw new AppError(409, 'Event type with this name already exists');
    }
};

export const createEventType = async (data: CreateEventTypeInput) => {
    await ensureUniqueName(data.name);

    return prisma.eventType.create({
        data: { name: data.name },
    });
};

export const getEventTypes = async (query: EventTypeListQuery) => {
    return prisma.eventType.findMany({
        where: {
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        orderBy: { name: 'asc' },
    });
};

export const getEventTypeById = async (id: string) => {
    const eventType = await prisma.eventType.findUnique({
        where: { id },
    });

    if (!eventType) {
        throw new AppError(404, 'Event type not found');
    }

    return eventType;
};

export const updateEventType = async (id: string, data: UpdateEventTypeInput) => {
    await getEventTypeById(id);

    if (data.name) {
        await ensureUniqueName(data.name, id);
    }

    return prisma.eventType.update({
        where: { id },
        data: {
            ...(data.name && { name: data.name }),
        },
    });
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
