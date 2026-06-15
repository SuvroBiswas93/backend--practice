import { prisma } from '@db';
import { AppError } from '@utils';
import type { CreateEventStatusInput, EventStatusListQuery, UpdateEventStatusInput } from './event-status.interface';

const ensureUniqueName = async (hotelId: string | null, name: string, excludeId?: string) => {
    const existing = await prisma.eventStatus.findFirst({
        where: {
            ...(hotelId && { hotelId }),
            name,
            ...(excludeId && { NOT: { id: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Event status with this name already exists' + (hotelId ? ' for this hotel' : ''));
    }
};

const assertStatusBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.eventStatus.findUnique({
            where: { id },
            select: {
                id: true,
                hotelId: true,
                name: true,
            },
        });
        if (!exists) throw new AppError(404, 'Event status not found');
        return exists;
    }

    const eventStatus = await prisma.eventStatus.findFirst({
        where: { id, hotelId },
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

export const createEventStatus = async (hotelId: string, data: CreateEventStatusInput) => {
    await ensureUniqueName(hotelId, data.name);

    return prisma.eventStatus.create({
        data: {
            hotelId,
            name: data.name,
        },
        select: {
            id: true,
            hotelId: true,
            name: true,
        },
    });
};

export const getEventStatuses = async (hotelId: string | null, query: EventStatusListQuery) => {
    return prisma.eventStatus.findMany({
        where: {
            ...(hotelId && { hotelId }),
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

export const getEventStatusById = async (id: string, hotelId: string | null) => {
    return assertStatusBelongsToHotel(id, hotelId);
};

export const updateEventStatus = async (id: string, hotelId: string | null, data: UpdateEventStatusInput) => {
    let eventStatus = await assertStatusBelongsToHotel(id, hotelId);

    if (data.name) {
        await ensureUniqueName(hotelId, data.name, id);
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

export const deleteEventStatus = async (id: string, hotelId: string | null) => {
    await assertStatusBelongsToHotel(id, hotelId);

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
