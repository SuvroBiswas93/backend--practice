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

const ensureHallExists = async (hallId: string) => {
    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
        select: { id: true },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }
};

const ensureFacilityExists = async (facilityId: string) => {
    const facility = await prisma.facility.findUnique({
        where: { id: facilityId },
        select: { id: true },
    });

    if (!facility) {
        throw new AppError(404, 'Facility not found');
    }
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

export const createEventHallFacility = async (data: CreateEventHallFacilityInput) => {
    await ensureHallExists(data.hallId);
    await ensureFacilityExists(data.facilityId);
    await ensureNotDuplicate(data.hallId, data.facilityId);

    return prisma.eventHallFacility.create({
        data: {
            hallId: data.hallId,
            facilityId: data.facilityId,
        },
        include: includeRelations,
    });
};

export const getEventHallFacilities = async (query: EventHallFacilityListQuery) => {
    return prisma.eventHallFacility.findMany({
        where: {
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.facilityId && { facilityId: query.facilityId }),
        },
        include: includeRelations,
        orderBy: { hallId: 'asc' },
    });
};

export const getEventHallFacility = async (hallId: string, facilityId: string) => {
    const association = await prisma.eventHallFacility.findUnique({
        where: { hallId_facilityId: { hallId, facilityId } },
        include: includeRelations,
    });

    if (!association) {
        throw new AppError(404, 'Event hall facility association not found');
    }

    return association;
};

export const deleteEventHallFacility = async (hallId: string, facilityId: string) => {
    await getEventHallFacility(hallId, facilityId);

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
