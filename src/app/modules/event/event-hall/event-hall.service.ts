import { prisma } from '@db';
import { AppError, generateSlug } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import {
    EventHallAvailabilityStatus,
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

const ensureSlugIsAvailable = async (hotelId: string | null, slug: string, excludeHallId?: string) => {
    if (!hotelId) {
        const existingHall = await prisma.eventHall.findFirst({
            where: {
                slug,
                ...(excludeHallId && { id: { not: excludeHallId } }),
            },
            select: { id: true },
        });

        if (existingHall) {
            throw new AppError(409, 'Event hall with this name already exists');
        }
        return;
    }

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

export const createEventHall = async (hotelId: string, data: CreateEventHallInput) => {
    const slug = createSlug(data.name);
    await ensureSlugIsAvailable(hotelId, slug);

    const createData: Prisma.EventHallUncheckedCreateInput = {
        hotelId,
        name: data.name,
        slug,
        ...(data.location !== undefined && { location: data.location }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
    };

    return prisma.eventHall.create({ data: createData });
};

export const getEventHalls = async (hotelId: string | null, query: EventHallListQuery) => {
    return prisma.eventHall.findMany({
        where: {
            ...(hotelId && { hotelId }),
            ...(query.availabilityStatus && { availabilityStatus: query.availabilityStatus as any }),
            ...(query.supportedEventType && { supportedEventTypes: { has: query.supportedEventType as any } }),
        },
        include: {
            hotel: true,
            events: true,
        },
        orderBy: { name: 'asc' },
    });
};

export const getEventHallBySlug = async (slug: string, hotelId: string | null) => {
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

export const getEventHallById = async (hallId: string, hotelId: string | null) => {
    await assertHallBelongsToHotel(hallId, hotelId);

    return prisma.eventHall.findUnique({
        where: { id: hallId },
        include: {
            hotel: true,
            events: true,
        },
    });
};

export const updateEventHall = async (hallId: string, hotelId: string | null, data: UpdateEventHallInput) => {
    await assertHallBelongsToHotel(hallId, hotelId);

    const currentHall = await prisma.eventHall.findUnique({
        where: { id: hallId },
    });

    if (!currentHall) {
        throw new AppError(404, 'Event hall not found');
    }

    const nextSlug = data.name ? createSlug(data.name) : currentHall.slug;

    await ensureSlugIsAvailable(hotelId, nextSlug, hallId);

    if (data.capacity !== undefined) {
        await ensureCapacityCanShrink(hallId, data.capacity);
    }

    const updateData: Prisma.EventHallUncheckedUpdateInput = {
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
    };

    return prisma.eventHall.update({
        where: { id: hallId },
        data: updateData,
    });
};

export const deleteEventHall = async (hallId: string, hotelId: string | null) => {
    await assertHallBelongsToHotel(hallId, hotelId);

    const activeEvent = await prisma.event.findFirst({
        where: {
            hallId,
            ...(hotelId && { hotelId }),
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

export const getEventHallAvailability = async (hallId: string, hotelId: string | null, query: EventHallAvailabilityQuery) => {
    await assertHallBelongsToHotel(hallId, hotelId);

    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    const conflictingEvents = await prisma.event.findMany({
        where: {
            hallId,
            ...(hotelId && { hotelId }),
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
