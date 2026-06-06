import { prisma } from '@db';
import type { CreateEventHallEventTypeInput, EventHallEventTypeListQuery } from './event-hall-event-type.interface';
import { AppError } from '@utils';

const includeRelations = {
    hall: {
        select: {
            id: true,
            name: true,
            slug: true,
        },
    },
    type: {
        select: {
            id: true,
            name: true,
        },
    },
};

const ensureHallExists = async (hallId: string) => {
    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
        select: { id: true },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }
};

const ensureEventTypeExists = async (typeId: string) => {
    const eventType = await prisma.eventType.findUnique({
        where: { id: typeId },
        select: { id: true },
    });

    if (!eventType) {
        throw new AppError(404, 'Event type not found');
    }
};

const ensureNotDuplicate = async (hallId: string, typeId: string) => {
    const existing = await prisma.eventHallEventType.findUnique({
        where: { hallId_typeId: { hallId, typeId } },
        select: { hallId: true },
    });

    if (existing) {
        throw new AppError(409, 'Event hall event type association already exists');
    }
};

export const createEventHallEventType = async (data: CreateEventHallEventTypeInput) => {
    await ensureHallExists(data.hallId);
    await ensureEventTypeExists(data.typeId);
    await ensureNotDuplicate(data.hallId, data.typeId);

    return prisma.eventHallEventType.create({
        data: {
            hallId: data.hallId,
            typeId: data.typeId,
        },
        include: includeRelations,
    });
};

export const getEventHallEventTypes = async (query: EventHallEventTypeListQuery) => {
    return prisma.eventHallEventType.findMany({
        where: {
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.typeId && { typeId: query.typeId }),
        },
        include: includeRelations,
        orderBy: { hallId: 'asc' },
    });
};

export const getEventHallEventType = async (hallId: string, typeId: string) => {
    const association = await prisma.eventHallEventType.findUnique({
        where: { hallId_typeId: { hallId, typeId } },
        include: includeRelations,
    });

    if (!association) {
        throw new AppError(404, 'Event hall event type association not found');
    }

    return association;
};

export const deleteEventHallEventType = async (hallId: string, typeId: string) => {
    await getEventHallEventType(hallId, typeId);

    return prisma.eventHallEventType.delete({
        where: { hallId_typeId: { hallId, typeId } },
    });
};

export const eventHallEventTypeService = {
    createEventHallEventType,
    getEventHallEventTypes,
    getEventHallEventType,
    deleteEventHallEventType,
};
