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

const assertHallBelongsToHotel = async (hallId: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.eventHall.findUnique({
            where: { id: hallId },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Event hall not found');
        return exists;
    }

    const hall = await prisma.eventHall.findFirst({
        where: { id: hallId, hotelId },
        select: { id: true },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    return hall;
};

const assertEventTypeBelongsToHotel = async (typeId: string, hotelId: string) => {
    const eventType = await prisma.eventType.findFirst({
        where: { id: typeId, hotelId },
        select: { id: true },
    });

    if (!eventType) {
        throw new AppError(404, 'Event type not found');
    }

    return eventType;
};

const assertAssociationBelongsToHotel = async (hallId: string, typeId: string, hotelId: string | null) => {
    const association = await prisma.eventHallEventType.findUnique({
        where: { hallId_typeId: { hallId, typeId } },
        include: { hall: { select: { hotelId: true } } },
    });

    if (!association) {
        throw new AppError(404, 'Event hall event type association not found');
    }

    if (hotelId && association.hall.hotelId !== hotelId) {
        throw new AppError(404, 'Event hall event type association not found');
    }

    return association;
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

export const createEventHallEventType = async (hotelId: string, data: CreateEventHallEventTypeInput) => {
    await assertHallBelongsToHotel(data.hallId, hotelId);
    await assertEventTypeBelongsToHotel(data.typeId, hotelId);
    await ensureNotDuplicate(data.hallId, data.typeId);

    return prisma.eventHallEventType.create({
        data: {
            hallId: data.hallId,
            typeId: data.typeId,
        },
        include: includeRelations,
    });
};

export const getEventHallEventTypes = async (hotelId: string | null, query: EventHallEventTypeListQuery) => {
    return prisma.eventHallEventType.findMany({
        where: {
            ...(hotelId && { hall: { hotelId } }),
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.typeId && { typeId: query.typeId }),
        },
        include: includeRelations,
        orderBy: { hallId: 'asc' },
    });
};

export const getEventHallEventType = async (hallId: string, typeId: string, hotelId: string | null) => {
    await assertAssociationBelongsToHotel(hallId, typeId, hotelId);

    return prisma.eventHallEventType.findUnique({
        where: { hallId_typeId: { hallId, typeId } },
        include: includeRelations,
    });
};

export const deleteEventHallEventType = async (hallId: string, typeId: string, hotelId: string | null) => {
    await assertAssociationBelongsToHotel(hallId, typeId, hotelId);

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
