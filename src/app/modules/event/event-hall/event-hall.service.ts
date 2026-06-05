import { prisma } from '@db';
import type { Prisma } from '../../../../generated/prisma/client';
import { AppError } from '@utils';
import {
    EventHallAvailabilityStatus,
    EventHallPriceType,
    type CreateEventHallInput,
    type EventHallAvailabilityQuery,
    type EventHallListQuery,
    type UpdateEventHallInput,
} from './event-hall.interface';

const activeConflictStatuses = ['APPROVED', 'SCHEDULED', 'LIVE'];

const createSlug = (name: string): string => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const ensureHotelExists = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }
};

const ensureSlugIsAvailable = async (hotelId: string, slug: string, excludeHallId?: string) => {
    const existingHall = await prisma.eventHall.findUnique({
        where: { hotelId_slug: { hotelId, slug } },
        select: { id: true },
    });

    if (existingHall && existingHall.id !== excludeHallId) {
        throw new AppError(409, 'Event hall with this name already exists for this hotel');
    }
};

const ensureCapacityCanShrink = async (hallId: string, capacity: number) => {
    const largestEvent = await prisma.event.findFirst({
        where: {
            hallId,
            status: { name: { in: activeConflictStatuses } },
        },
        orderBy: { capacity: 'desc' },
        select: { capacity: true, title: true },
    });

    if (largestEvent && largestEvent.capacity > capacity) {
        throw new AppError(400, 'Event hall capacity cannot be lower than an active event capacity');
    }
};

export const createEventHall = async (data: CreateEventHallInput) => {
    await ensureHotelExists(data.hotelId);

    const slug = createSlug(data.name);
    await ensureSlugIsAvailable(data.hotelId, slug);

    const createData: Prisma.EventHallUncheckedCreateInput = {
        hotelId: data.hotelId,
        name: data.name,
        slug,
        location: data.location,
        capacity: data.capacity,
        supportedEventTypes: data.supportedEventTypes,
        facilities: data.facilities ?? [],
        images: data.images ?? [],
        priceName: data.priceName,
        priceType: data.priceType as any,
        pricing: data.pricing as Prisma.InputJsonValue,
        availabilityDate: data.availabilityDate,
        availabilityStatus: (data.availabilityStatus ?? EventHallAvailabilityStatus.AVAILABLE) as any,
    };

    return prisma.eventHall.create({
        data: createData,
    });
};

export const getEventHalls = async (query: EventHallListQuery) => {
    return prisma.eventHall.findMany({
        where: {
            ...(query.hotelId && { hotelId: query.hotelId }),
            ...(query.availabilityStatus && { availabilityStatus: query.availabilityStatus as any }),
            ...(query.supportedEventType && { supportedEventTypes: { has: query.supportedEventType as any } }),
        },
        include: {
            hotel: true,
            events: true,
        },
        orderBy: [{ hotelId: 'asc' }, { name: 'asc' }],
    });
};

export const getEventHallBySlug = async (slug: string, hotelId?: string) => {
    return prisma.eventHall.findFirst({
        where: {
            slug,
            ...(hotelId && { hotelId }),
        },
        include: {
            hotel: true,
            events: true,
        },
    });
};

export const getEventHallById = async (hallId: string) => {
    return prisma.eventHall.findUnique({
        where: { id: hallId },
        include: {
            hotel: true,
            events: true,
        },
    });
};

export const updateEventHall = async (hallId: string, data: UpdateEventHallInput) => {
    const currentHall = await prisma.eventHall.findUnique({
        where: { id: hallId },
    });

    if (!currentHall) {
        throw new AppError(404, 'Event hall not found');
    }

    const nextHotelId = data.hotelId ?? currentHall.hotelId;
    const nextSlug = data.name ? createSlug(data.name) : currentHall.slug;

    await ensureHotelExists(nextHotelId);
    await ensureSlugIsAvailable(nextHotelId, nextSlug, hallId);

    if (data.capacity !== undefined) {
        await ensureCapacityCanShrink(hallId, data.capacity);
    }

    const updateData: Prisma.EventHallUncheckedUpdateInput = {
        ...(data.hotelId && { hotelId: data.hotelId }),
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.supportedEventTypes && { supportedEventTypes: data.supportedEventTypes as any }),
        ...(data.facilities !== undefined && { facilities: data.facilities }),
        ...(data.images !== undefined && { images: data.images }),
        ...(data.priceName !== undefined && { priceName: data.priceName }),
        ...(data.priceType && { priceType: data.priceType as any }),
        ...(data.pricing !== undefined && { pricing: data.pricing as Prisma.InputJsonValue }),
        ...(data.availabilityDate !== undefined && { availabilityDate: data.availabilityDate }),
        ...(data.availabilityStatus && { availabilityStatus: data.availabilityStatus as any }),
    };

    return prisma.eventHall.update({
        where: { id: hallId },
        data: updateData,
    });
};

export const deleteEventHall = async (hallId: string) => {
    const activeEvent = await prisma.event.findFirst({
        where: {
            hallId,
            status: { name: { in: activeConflictStatuses } },
        },
        select: { id: true },
    });

    if (activeEvent) {
        throw new AppError(400, 'Event hall cannot be deleted while active events are assigned');
    }

    await prisma.eventHall.delete({
        where: { id: hallId },
    });
};

export const getEventHallAvailability = async (hallId: string, query: EventHallAvailabilityQuery) => {
    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    const conflictingEvents = await prisma.event.findMany({
        where: {
            hallId,
            status: { name: { in: activeConflictStatuses } },
            startDate: { lt: query.endDate },
            endDate: { gt: query.startDate },
        },
        orderBy: { startDate: 'asc' },
        select: {
            id: true,
            title: true,
            status: true,
            startDate: true,
            endDate: true,
        },
    });

    return {
        hall,
        requestedRange: query,
        isAvailable: hall.availabilityStatus === EventHallAvailabilityStatus.AVAILABLE && conflictingEvents.length === 0,
        conflictingEvents,
    };
};

export const eventHallService = {
    createEventHall,
    getEventHalls,
    getEventHallBySlug,
    getEventHallById,
    updateEventHall,
    deleteEventHall,
    getEventHallAvailability,
};
