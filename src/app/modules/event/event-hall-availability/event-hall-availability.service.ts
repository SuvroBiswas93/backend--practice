import { prisma } from '@db';
import type { CreateEventHallAvailabilityInput, EventHallAvailabilityListQuery, UpdateEventHallAvailabilityInput } from './event-hall-availability.interface';
import { AppError } from '@utils';

const hallInclude = {
    hall: {
        select: {
            id: true,
            name: true,
            slug: true,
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

export const createEventHallAvailability = async (data: CreateEventHallAvailabilityInput) => {
    await ensureHallExists(data.hallId);

    return prisma.eventHallAvailability.create({
        data: {
            hallId: data.hallId,
            startDate: data.startDate,
            endDate: data.endDate,
            status: data.status,
        },
        include: hallInclude,
    });
};

export const getEventHallAvailabilities = async (query: EventHallAvailabilityListQuery) => {
    return prisma.eventHallAvailability.findMany({
        where: {
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.status && { status: query.status }),
        },
        include: hallInclude,
        orderBy: { startDate: 'asc' },
    });
};

export const getEventHallAvailabilityById = async (availabilityId: string) => {
    const availability = await prisma.eventHallAvailability.findUnique({
        where: { id: availabilityId },
        include: hallInclude,
    });

    if (!availability) {
        throw new AppError(404, 'Event hall availability not found');
    }

    return availability;
};

export const updateEventHallAvailability = async (availabilityId: string, data: UpdateEventHallAvailabilityInput) => {
    await getEventHallAvailabilityById(availabilityId);

    if (data.hallId) {
        await ensureHallExists(data.hallId);
    }

    return prisma.eventHallAvailability.update({
        where: { id: availabilityId },
        data: {
            ...(data.hallId && { hallId: data.hallId }),
            ...(data.startDate && { startDate: data.startDate }),
            ...(data.endDate && { endDate: data.endDate }),
            ...(data.status && { status: data.status }),
        },
        include: hallInclude,
    });
};

export const deleteEventHallAvailability = async (availabilityId: string) => {
    await getEventHallAvailabilityById(availabilityId);

    return prisma.eventHallAvailability.delete({
        where: { id: availabilityId },
    });
};

export const eventHallAvailabilityService = {
    createEventHallAvailability,
    getEventHallAvailabilities,
    getEventHallAvailabilityById,
    updateEventHallAvailability,
    deleteEventHallAvailability,
};
