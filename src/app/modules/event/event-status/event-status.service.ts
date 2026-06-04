import { prisma } from '@/lib/prisma';
import type { CreateEventStatusInput, EventStatusListQuery, UpdateEventStatusInput } from './event-status.interface';
import { AppError } from '@/app/utils/errors/AppError';

const ensureUniqueName = async (name: string, excludeId?: string) => {
    const existing = await prisma.eventStatus.findUnique({
        where: { name },
        select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
        throw new AppError(409, 'Event status with this name already exists');
    }
};

export const createEventStatus = async (data: CreateEventStatusInput) => {
    await ensureUniqueName(data.name);

    return prisma.eventStatus.create({
        data: { name: data.name },
    });
};

export const getEventStatuses = async (query: EventStatusListQuery) => {
    return prisma.eventStatus.findMany({
        where: {
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        orderBy: { name: 'asc' },
    });
};

export const getEventStatusById = async (id: string) => {
    const eventStatus = await prisma.eventStatus.findUnique({
        where: { id },
    });

    if (!eventStatus) {
        throw new AppError(404, 'Event status not found');
    }

    return eventStatus;
};

export const updateEventStatus = async (id: string, data: UpdateEventStatusInput) => {
    await getEventStatusById(id);

    if (data.name) {
        await ensureUniqueName(data.name, id);
    }

    return prisma.eventStatus.update({
        where: { id },
        data: {
            ...(data.name && { name: data.name }),
        },
    });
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
