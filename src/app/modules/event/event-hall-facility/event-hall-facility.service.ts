import { prisma } from '@db';
import type { CreateEventHallFacilityInput, EventHallFacilityListQuery } from './event-hall-facility.interface';
import { AppError } from '@utils';

const includeRelations = {
    hall: {
        select: {
            id: true,
            name: true,
            slug: true,
        },
    },
    facility: {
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

const assertAssociationBelongsToHotel = async (hallId: string, facilityId: string, hotelId: string | null) => {
    const association = await prisma.eventHallFacility.findUnique({
        where: { hallId_facilityId: { hallId, facilityId } },
        include: { hall: { select: { hotelId: true } } },
    });

    if (!association) {
        throw new AppError(404, 'Event hall facility association not found');
    }

    if (hotelId && association.hall.hotelId !== hotelId) {
        throw new AppError(404, 'Event hall facility association not found');
    }

    return association;
};

const ensureNotDuplicate = async (hallId: string, facilityId: string) => {
    const existing = await prisma.eventHallFacility.findUnique({
        where: { hallId_facilityId: { hallId, facilityId } },
        select: { hallId: true },
    });

    if (existing) {
        throw new AppError(409, 'Event hall facility association already exists');
    }
};

export const createEventHallFacility = async (hotelId: string, data: CreateEventHallFacilityInput) => {
    await assertHallBelongsToHotel(data.hallId, hotelId);
    await ensureNotDuplicate(data.hallId, data.facilityId);

    return prisma.eventHallFacility.create({
        data: {
            hallId: data.hallId,
            facilityId: data.facilityId,
        },
        include: includeRelations,
    });
};

export const getEventHallFacilities = async (hotelId: string | null, query: EventHallFacilityListQuery) => {
    return prisma.eventHallFacility.findMany({
        where: {
            ...(hotelId && { hall: { hotelId } }),
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.facilityId && { facilityId: query.facilityId }),
        },
        include: includeRelations,
        orderBy: { hallId: 'asc' },
    });
};

export const getEventHallFacility = async (hallId: string, facilityId: string, hotelId: string | null) => {
    await assertAssociationBelongsToHotel(hallId, facilityId, hotelId);

    return prisma.eventHallFacility.findUnique({
        where: { hallId_facilityId: { hallId, facilityId } },
        include: includeRelations,
    });
};

export const deleteEventHallFacility = async (hallId: string, facilityId: string, hotelId: string | null) => {
    await assertAssociationBelongsToHotel(hallId, facilityId, hotelId);

    return prisma.eventHallFacility.delete({
        where: { hallId_facilityId: { hallId, facilityId } },
    });
};

export const eventHallFacilityService = {
    createEventHallFacility,
    getEventHallFacilities,
    getEventHallFacility,
    deleteEventHallFacility,
};
