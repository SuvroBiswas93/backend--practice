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

const assertHallBelongsToHotel = async (hallId: string, hotelId: string) => {
    const hall = await prisma.eventHall.findFirst({
        where: { id: hallId, hotelId },
        select: { id: true },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    return hall;
};

const assertAvailabilityBelongsToHotel = async (availabilityId: string, hotelId: string) => {
    const availability = await prisma.eventHallAvailability.findUnique({
        where: { id: availabilityId },
        include: { hall: { select: { hotelId: true } } },
    });

    if (!availability || availability.hall.hotelId !== hotelId) {
        throw new AppError(404, 'Event hall availability not found');
    }

    return availability;
};

export const createEventHallAvailability = async (hotelId: string, data: CreateEventHallAvailabilityInput) => {
    await assertHallBelongsToHotel(data.hallId, hotelId);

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

export const getEventHallAvailabilities = async (hotelId: string, query: EventHallAvailabilityListQuery) => {
    return prisma.eventHallAvailability.findMany({
        where: {
            hall: { hotelId },
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.status && { status: query.status }),
        },
        include: hallInclude,
        orderBy: { startDate: 'asc' },
    });
};

export const getEventHallAvailabilityById = async (availabilityId: string, hotelId: string) => {
    const availability = await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

    return {
        ...availability,
        hall: availability.hall,
    };
};

export const updateEventHallAvailability = async (availabilityId: string, hotelId: string, data: UpdateEventHallAvailabilityInput) => {
    await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

    if (data.hallId) {
        await assertHallBelongsToHotel(data.hallId, hotelId);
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

export const deleteEventHallAvailability = async (availabilityId: string, hotelId: string) => {
    await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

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
