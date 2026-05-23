import { prisma } from '@/lib/prisma';
import type { Prisma } from '../../../generated/prisma/client';
import { EventHallAvailabilityStatus } from '@modules/event-hall/event-hall.interface';
import {
    EventStatus,
    type CreateEventInput,
    type EventListQuery,
    type UpdateEventInput,
} from './event.interface';

const activeConflictStatuses = [EventStatus.APPROVED, EventStatus.SCHEDULED, EventStatus.LIVE];

const createSlug = (title: string): string => {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const isEventLive = (startDate: Date, endDate: Date): boolean => {
    const now = new Date();
    return now >= startDate && now <= endDate;
};

const serializeEvent = (event: any) => {
    return {
        ...event,
        isLive: isEventLive(event.startDate, event.endDate),
    };
};

const ensureHotelExists = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }
};

const ensureNoHallConflict = async (
    hotelId: string,
    hallId: string | null | undefined,
    startDate: Date,
    endDate: Date,
    excludeEventId?: string
) => {
    if (!hallId) return;

    const conflictingEvent = await prisma.event.findFirst({
        where: {
            hotelId,
            hallId,
            eventStatus: { in: activeConflictStatuses },
            startDate: { lt: endDate },
            endDate: { gt: startDate },
            ...(excludeEventId && { id: { not: excludeEventId } }),
        },
        select: { id: true, title: true },
    });

    if (conflictingEvent) {
        throw new Error('Event hall is already booked for this time range');
    }
};

const ensureHallCanHostEvent = async (
    hotelId: string,
    hallId: string | null | undefined,
    type: string,
    capacity: number
) => {
    if (!hallId) return;

    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
        select: {
            hotelId: true,
            capacity: true,
            supportedEventTypes: true,
            availabilityStatus: true,
        },
    });

    if (!hall || hall.hotelId !== hotelId) {
        throw new Error('Event hall not found for this hotel');
    }

    if (hall.availabilityStatus !== EventHallAvailabilityStatus.AVAILABLE) {
        throw new Error('Event hall is not available');
    }

    if (!hall.supportedEventTypes.some((supportedType) => supportedType === type)) {
        throw new Error('Event hall does not support this event type');
    }

    if (capacity > hall.capacity) {
        throw new Error('Event capacity exceeds event hall capacity');
    }
};

export const createEvent = async (data: CreateEventInput) => {
    await ensureHotelExists(data.hotelId);

    const slug = createSlug(data.title);

    await ensureHallCanHostEvent(data.hotelId, data.hallId, data.type, data.capacity);
    await ensureNoHallConflict(data.hotelId, data.hallId, data.startDate, data.endDate);

    const createData: Prisma.EventUncheckedCreateInput = {
        hotelId: data.hotelId,
        hallId: data.hallId ?? null,
        title: data.title,
        slug,
        type: data.type,
        description: data.description ?? null,
        eventStatus: data.eventStatus ?? EventStatus.DRAFT,
        startDate: data.startDate,
        endDate: data.endDate,
        capacity: data.capacity,
        ticketPrice: data.ticketPrice,
        thumbnail: data.thumbnail ?? null,
        gallery: data.gallery ?? [],
        organizerInfo: (data.organizerInfo ?? {}) as Prisma.InputJsonValue,
        createdBy: data.createdBy ?? null,
    };

    const event = await prisma.event.create({
        data: createData,
    });

    return serializeEvent(event);
};

export const getEvents = async (query: EventListQuery) => {
    const now = new Date();

    const events = await prisma.event.findMany({
        where: {
            ...(query.hotelId && { hotelId: query.hotelId }),
            ...(query.status && { eventStatus: query.status }),
            ...(query.type && { type: query.type }),
            ...(query.live && {
                startDate: { lte: now },
                endDate: { gte: now },
                eventStatus: { in: [EventStatus.SCHEDULED, EventStatus.LIVE] },
            }),
            ...(!query.status && !query.live && {
                eventStatus: { not: EventStatus.ARCHIVED },
            }),
        },
        orderBy: { startDate: 'asc' },
    });

    return events.map(serializeEvent);
};

export const getLiveEvents = async () => {
    return getEvents({ live: true });
};

export const getEventBySlug = async (slug: string) => {
    const event = await prisma.event.findFirst({
        where: {
            slug,
            eventStatus: { not: EventStatus.ARCHIVED },
        },
    });

    return event ? serializeEvent(event) : null;
};

export const updateEvent = async (eventId: string, data: UpdateEventInput) => {
    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
    });

    if (!currentEvent) {
        throw new Error('Event not found');
    }

    const nextHotelId = data.hotelId ?? currentEvent.hotelId;
    const nextHallId = data.hallId === undefined ? currentEvent.hallId : data.hallId;
    const nextType = data.type ?? currentEvent.type;
    const nextStartDate = data.startDate ?? currentEvent.startDate;
    const nextEndDate = data.endDate ?? currentEvent.endDate;
    const nextCapacity = data.capacity ?? currentEvent.capacity;

    await ensureHotelExists(nextHotelId);
    await ensureHallCanHostEvent(nextHotelId, nextHallId, nextType, nextCapacity);
    await ensureNoHallConflict(nextHotelId, nextHallId, nextStartDate, nextEndDate, eventId);

    const updateData: Prisma.EventUncheckedUpdateInput = {
        ...(data.hotelId && { hotelId: data.hotelId }),
        ...(data.hallId !== undefined && { hallId: data.hallId }),
        ...(data.title && { title: data.title, slug: createSlug(data.title) }),
        ...(data.type && { type: data.type }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.eventStatus && { eventStatus: data.eventStatus }),
        ...(data.startDate && { startDate: data.startDate }),
        ...(data.endDate && { endDate: data.endDate }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.ticketPrice !== undefined && { ticketPrice: data.ticketPrice }),
        ...(data.thumbnail !== undefined && { thumbnail: data.thumbnail }),
        ...(data.gallery !== undefined && { gallery: data.gallery }),
        ...(data.organizerInfo !== undefined && { organizerInfo: data.organizerInfo as Prisma.InputJsonValue }),
    };

    const event = await prisma.event.update({
        where: { id: eventId },
        data: updateData,
    });

    return serializeEvent(event);
};

export const deleteEvent = async (eventId: string) => {
    await prisma.event.delete({
        where: { id: eventId },
    });
};

export const approveEvent = async (eventId: string) => {
    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
    });

    if (!currentEvent) {
        throw new Error('Event not found');
    }

    if (currentEvent.eventStatus !== EventStatus.PENDING_APPROVAL) {
        throw new Error('Only pending approval events can be approved');
    }

    const event = await prisma.event.update({
        where: { id: eventId },
        data: { eventStatus: EventStatus.APPROVED },
    });

    return serializeEvent(event);
};

export const publishEvent = async (eventId: string) => {
    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
    });

    if (!currentEvent) {
        throw new Error('Event not found');
    }

    if (currentEvent.eventStatus !== EventStatus.APPROVED && currentEvent.eventStatus !== EventStatus.SCHEDULED) {
        throw new Error('Only approved events can be published');
    }

    const event = await prisma.event.update({
        where: { id: eventId },
        data: { eventStatus: EventStatus.SCHEDULED },
    });

    return serializeEvent(event);
};

export const archiveEvent = async (eventId: string) => {
    const event = await prisma.event.update({
        where: { id: eventId },
        data: { eventStatus: EventStatus.ARCHIVED },
    });

    return serializeEvent(event);
};

export const eventService = {
    createEvent,
    getEvents,
    getLiveEvents,
    getEventBySlug,
    updateEvent,
    deleteEvent,
    approveEvent,
    publishEvent,
    archiveEvent,
};
