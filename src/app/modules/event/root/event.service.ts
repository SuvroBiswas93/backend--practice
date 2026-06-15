import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import { EventStatusName, type CreateEventInput, type EventListQuery, type UpdateEventInput } from './event.interface';

const activeConflictStatuses = [EventStatusName.APPROVED, EventStatusName.SCHEDULED, EventStatusName.LIVE];

const eventInclude = {
    type: true,
    status: true,
    hall: true,
    organizer: true,
    gallery: true,
} satisfies Prisma.EventInclude;

const createSlugBase = (title: string): string => {
    const slug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return slug || 'event';
};

const createUniqueSlug = async (title: string, hotelId: string | null, excludeEventId?: string): Promise<string> => {
    const baseSlug = createSlugBase(title);
    let slug = baseSlug;
    let suffix = 1;

    while (
        await prisma.event.findFirst({
            where: {
                ...(hotelId && { hotelId }),
                slug,
                ...(excludeEventId && { id: { not: excludeEventId } }),
            },
            select: { id: true },
        })
    ) {
        suffix += 1;
        slug = `${baseSlug}-${suffix}`;
    }

    return slug;
};

const isEventLive = (startDate: Date, endDate: Date): boolean => {
    const now = new Date();
    return now >= startDate && now <= endDate;
};

const serializeEvent = (event: any) => {
    return {
        ...event,
        ticketPrice: event.ticketPrice?.toString?.() ?? event.ticketPrice,
        isLive: isEventLive(event.startDate, event.endDate),
    };
};

const ensureEventTypeExists = async (typeId: string, hotelId: string | null) => {
    if (!hotelId) {
        const type = await prisma.eventType.findUnique({
            where: { id: typeId },
            select: { id: true },
        });
        if (!type) throw new AppError(404, 'Event type not found');
        return;
    }

    const type = await prisma.eventType.findFirst({
        where: { id: typeId, hotelId },
        select: { id: true },
    });

    if (!type) {
        throw new AppError(404, 'Event type not found');
    }
};

const ensureEventStatusExists = async (statusId: string, hotelId: string | null) => {
    if (!hotelId) {
        const status = await prisma.eventStatus.findUnique({
            where: { id: statusId },
            select: { id: true },
        });
        if (!status) throw new AppError(404, 'Event status not found');
        return;
    }

    const status = await prisma.eventStatus.findFirst({
        where: { id: statusId, hotelId },
        select: { id: true },
    });

    if (!status) {
        throw new AppError(404, 'Event status not found');
    }
};

const getStatusByName = async (name: EventStatusName, hotelId: string | null) => {
    if (!hotelId) {
        const status = await prisma.eventStatus.findFirst({
            where: { name },
            select: { id: true, name: true },
        });
        if (!status) throw new AppError(404, `Event status "${name}" not found`);
        return status;
    }

    const status = await prisma.eventStatus.findFirst({
        where: { name, hotelId },
        select: { id: true, name: true },
    });

    if (!status) {
        throw new AppError(404, `Event status "${name}" not found`);
    }

    return status;
};

const getDefaultStatusId = async (hotelId: string | null, statusId?: string): Promise<string> => {
    if (statusId) {
        await ensureEventStatusExists(statusId, hotelId);
        return statusId;
    }

    return (await getStatusByName(EventStatusName.DRAFT, hotelId)).id;
};

const ensureOrganizerExists = async (organizerId: string | null | undefined, hotelId: string | null) => {
    if (!organizerId) return;

    if (!hotelId) {
        const organizer = await prisma.organizer.findUnique({
            where: { id: organizerId },
            select: { id: true },
        });
        if (!organizer) throw new AppError(404, 'Organizer not found');
        return;
    }

    const organizer = await prisma.organizer.findFirst({
        where: { id: organizerId, hotelId },
        select: { id: true },
    });

    if (!organizer) {
        throw new AppError(404, 'Organizer not found');
    }
};

const ensureHallCanHostEvent = async (hallId: string | null | undefined, capacity: number, hotelId: string | null) => {
    if (!hallId) return;

    if (!hotelId) {
        const hall = await prisma.eventHall.findUnique({
            where: { id: hallId },
            select: { id: true, capacity: true },
        });
        if (!hall) throw new AppError(404, 'Event hall not found');
        if (hall.capacity !== null && capacity > hall.capacity) {
            throw new AppError(400, 'Event capacity exceeds event hall capacity');
        }
        return;
    }

    const hall = await prisma.eventHall.findFirst({
        where: { id: hallId, hotelId },
        select: {
            id: true,
            capacity: true,
        },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    if (hall.capacity !== null && capacity > hall.capacity) {
        throw new AppError(400, 'Event capacity exceeds event hall capacity');
    }
};

const ensureNoHallConflict = async (hallId: string | null | undefined, startDate: Date, endDate: Date, hotelId: string | null, excludeEventId?: string) => {
    if (!hallId) return;

    const conflictingEvent = await prisma.event.findFirst({
        where: {
            hallId,
            ...(hotelId && { hotelId }),
            status: { name: { in: activeConflictStatuses } },
            startDate: { lt: endDate },
            endDate: { gt: startDate },
            ...(excludeEventId && { id: { not: excludeEventId } }),
        },
        select: { id: true, title: true },
    });

    if (conflictingEvent) {
        throw new AppError(400, 'Event hall is already booked for this time range');
    }
};

const assertEventBelongsToHotel = async (eventId: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.event.findUnique({
            where: { id: eventId },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Event not found');
        return exists;
    }

    const event = await prisma.event.findFirst({
        where: { id: eventId, hotelId },
        select: { id: true },
    });

    if (!event) {
        throw new AppError(404, 'Event not found');
    }

    return event;
};

export const createEvent = async (hotelId: string, data: CreateEventInput) => {
    await ensureEventTypeExists(data.typeId, hotelId);
    await ensureEventStatusExists(data.statusId, hotelId);

    const slug = await createUniqueSlug(data.title, hotelId);

    await ensureOrganizerExists(data.organizerId, hotelId);
    await ensureHallCanHostEvent(data.hallId, data.capacity, hotelId);
    await ensureNoHallConflict(data.hallId, data.startDate, data.endDate, hotelId);

    const createData: Prisma.EventUncheckedCreateInput = {
        hotelId,
        hallId: data.hallId ?? null,
        title: data.title,
        slug,
        typeId: data.typeId,
        statusId: data.statusId,
        description: data.description ?? null,
        startDate: data.startDate,
        endDate: data.endDate,
        capacity: data.capacity,
        ticketPrice: data.ticketPrice,
        thumbnail: data.thumbnail ?? null,
        organizerId: data.organizerId ?? null,
        gallery:
            data.gallery && data.gallery.length > 0
                ? {
                      create: data.gallery.map((image) => ({ imageUrl: image })),
                  }
                : undefined,
    };

    const event = await prisma.event.create({
        data: createData,
        include: eventInclude,
    });

    return serializeEvent(event);
};

export const getEvents = async (hotelId: string | null, query: EventListQuery) => {
    const now = new Date();

    const events = await prisma.event.findMany({
        where: {
            ...(hotelId && { hotelId }),
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.statusId && { statusId: query.statusId }),
            ...(query.typeId && { typeId: query.typeId }),
            ...(query.organizerId && { organizerId: query.organizerId }),
            ...(query.live && {
                startDate: { lte: now },
                endDate: { gte: now },
                status: { name: { in: [EventStatusName.SCHEDULED, EventStatusName.LIVE] } },
            }),
            ...(!query.statusId &&
                !query.live && {
                    status: { name: { not: EventStatusName.ARCHIVED } },
                }),
        },
        include: eventInclude,
        orderBy: { startDate: 'asc' },
    });

    return events.map(serializeEvent);
};

export const getLiveEvents = async (hotelId: string | null) => {
    return getEvents(hotelId, { live: true });
};

export const getEventBySlug = async (slug: string, hotelId: string | null) => {
    const event = await prisma.event.findFirst({
        where: {
            slug,
            ...(hotelId && { hotelId }),
            status: { name: { not: EventStatusName.ARCHIVED } },
        },
        include: eventInclude,
    });

    return event ? serializeEvent(event) : null;
};

export const updateEvent = async (eventId: string, hotelId: string | null, data: UpdateEventInput) => {
    await assertEventBelongsToHotel(eventId, hotelId);

    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
    });

    if (!currentEvent) {
        throw new AppError(404, 'Event not found');
    }

    const nextHallId = data.hallId === undefined ? currentEvent.hallId : data.hallId;
    const nextStartDate = data.startDate ?? currentEvent.startDate;
    const nextEndDate = data.endDate ?? currentEvent.endDate;
    const nextCapacity = data.capacity ?? currentEvent.capacity;

    if (data.typeId) {
        await ensureEventTypeExists(data.typeId, hotelId);
    }

    if (data.statusId) {
        await ensureEventStatusExists(data.statusId, hotelId);
    }

    await ensureOrganizerExists(data.organizerId, hotelId);
    await ensureHallCanHostEvent(nextHallId, nextCapacity, hotelId);
    await ensureNoHallConflict(nextHallId, nextStartDate, nextEndDate, hotelId, eventId);

    const updateData: Prisma.EventUncheckedUpdateInput = {
        ...(data.hallId !== undefined && { hallId: data.hallId }),
        ...(data.title && { title: data.title, slug: await createUniqueSlug(data.title, hotelId, eventId) }),
        ...(data.typeId && { typeId: data.typeId }),
        ...(data.statusId && { statusId: data.statusId }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.startDate && { startDate: data.startDate }),
        ...(data.endDate && { endDate: data.endDate }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.ticketPrice !== undefined && { ticketPrice: data.ticketPrice }),
        ...(data.thumbnail !== undefined && { thumbnail: data.thumbnail }),
        ...(data.organizerId !== undefined && { organizerId: data.organizerId }),
    };

    const event = await prisma.$transaction(async (tx) => {
        const updatedEvent = await tx.event.update({
            where: { id: eventId },
            data: updateData,
        });

        if (data.gallery !== undefined) {
            await replaceGallery(tx, eventId, data.gallery);
        }

        return tx.event.findUniqueOrThrow({
            where: { id: updatedEvent.id },
            include: eventInclude,
        });
    });

    return serializeEvent(event);
};

export const deleteEvent = async (eventId: string, hotelId: string | null) => {
    await assertEventBelongsToHotel(eventId, hotelId);

    await prisma.event.delete({
        where: { id: eventId },
    });
};

export const approveEvent = async (eventId: string, hotelId: string) => {
    await assertEventBelongsToHotel(eventId, hotelId);

    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
        include: { status: true },
    });

    if (!currentEvent) {
        throw new AppError(404, 'Event not found');
    }

    if (currentEvent.status.name !== EventStatusName.PENDING_APPROVAL) {
        throw new AppError(400, 'Only pending approval events can be approved');
    }

    const approvedStatus = await getStatusByName(EventStatusName.APPROVED, hotelId);
    const event = await prisma.event.update({
        where: { id: eventId },
        data: { statusId: approvedStatus.id },
        include: eventInclude,
    });

    return serializeEvent(event);
};

export const publishEvent = async (eventId: string, hotelId: string) => {
    await assertEventBelongsToHotel(eventId, hotelId);

    const currentEvent = await prisma.event.findUnique({
        where: { id: eventId },
        include: { status: true },
    });

    if (!currentEvent) {
        throw new AppError(404, 'Event not found');
    }

    if (currentEvent.status.name !== EventStatusName.APPROVED && currentEvent.status.name !== EventStatusName.SCHEDULED) {
        throw new AppError(400, 'Only approved events can be published');
    }

    const scheduledStatus = await getStatusByName(EventStatusName.SCHEDULED, hotelId);
    const event = await prisma.event.update({
        where: { id: eventId },
        data: { statusId: scheduledStatus.id },
        include: eventInclude,
    });

    return serializeEvent(event);
};

export const archiveEvent = async (eventId: string, hotelId: string) => {
    await assertEventBelongsToHotel(eventId, hotelId);

    const archivedStatus = await getStatusByName(EventStatusName.ARCHIVED, hotelId);

    const event = await prisma.event.update({
        where: { id: eventId },
        data: { statusId: archivedStatus.id },
        include: eventInclude,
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
