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

const createUniqueSlug = async (hotelId: string, title: string, excludeEventId?: string): Promise<string> => {
    const baseSlug = createSlugBase(title);
    let slug = baseSlug;
    let suffix = 1;

    while (
        await prisma.event.findFirst({
            where: {
                hotelId,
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

const ensureEventTypeExists = async (typeId: string) => {
    const type = await prisma.eventType.findUnique({
        where: { id: typeId },
        select: { id: true },
    });

    if (!type) {
        throw new AppError(404, 'Event type not found');
    }
};

const ensureEventStatusExists = async (statusId: string) => {
    const status = await prisma.eventStatus.findUnique({
        where: { id: statusId },
        select: { id: true },
    });

    if (!status) {
        throw new AppError(404, 'Event status not found');
    }
};

const getStatusByName = async (name: EventStatusName) => {
    const status = await prisma.eventStatus.findFirst({
        where: { name },
        select: { id: true, name: true },
    });

    if (!status) {
        throw new AppError(404, `Event status "${name}" not found`);
    }

    return status;
};

const getDefaultStatusId = async (statusId?: string): Promise<string> => {
    if (statusId) {
        await ensureEventStatusExists(statusId);
        return statusId;
    }

    return (await getStatusByName(EventStatusName.DRAFT)).id;
};

const ensureOrganizerExists = async (organizerId: string | null | undefined) => {
    if (!organizerId) return;

    const organizer = await prisma.organizer.findUnique({
        where: { id: organizerId },
        select: { id: true },
    });

    if (!organizer) {
        throw new AppError(404, 'Organizer not found');
    }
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

const ensureHallCanHostEvent = async (hallId: string | null | undefined, capacity: number) => {
    if (!hallId) return;

    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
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

const ensureNoHallConflict = async (hallId: string | null | undefined, startDate: Date, endDate: Date, excludeEventId?: string) => {
    if (!hallId) return;

    const conflictingEvent = await prisma.event.findFirst({
        where: {
            hallId,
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

const replaceGallery = async (tx: Prisma.TransactionClient, eventId: string, gallery: string[]) => {
    await tx.eventGallery.deleteMany({ where: { eventId } });

    if (gallery.length > 0) {
        await tx.eventGallery.createMany({
            data: gallery.map((image) => ({ eventId, imageUrl: image })),
        });
    }
};

export const createEvent = async (data: CreateEventInput) => {
    await ensureHotelExists(data.hotelId);
    await ensureEventTypeExists(data.typeId);
    await ensureEventStatusExists(data.statusId);

    const slug = await createUniqueSlug(data.title);

    await ensureOrganizerExists(data.organizerId);
    await ensureHallCanHostEvent(data.hallId, data.capacity);
    await ensureNoHallConflict(data.hallId, data.startDate, data.endDate);

    const createData: Prisma.EventUncheckedCreateInput = {
        hotelId: data.hotelId,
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

export const getEvents = async (query: EventListQuery) => {
    const now = new Date();

    const events = await prisma.event.findMany({
        where: {
            ...(query.hotelId && { hotelId: query.hotelId }),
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

export const getLiveEvents = async () => {
    return getEvents({ live: true });
};

export const getEventBySlug = async (slug: string) => {
    const event = await prisma.event.findFirst({
        where: {
            slug,
            status: { name: { not: EventStatusName.ARCHIVED } },
        },
        include: eventInclude,
    });

    return event ? serializeEvent(event) : null;
};

export const updateEvent = async (eventId: string, data: UpdateEventInput) => {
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
        await ensureEventTypeExists(data.typeId);
    }

    if (data.statusId) {
        await ensureEventStatusExists(data.statusId);
    }

    await ensureOrganizerExists(data.organizerId);
    await ensureHallCanHostEvent(nextHallId, nextCapacity);
    await ensureNoHallConflict(nextHallId, nextStartDate, nextEndDate, eventId);

    const updateData: Prisma.EventUncheckedUpdateInput = {
        ...(data.hallId !== undefined && { hallId: data.hallId }),
        ...(data.title && { title: data.title, slug: await createUniqueSlug(currentEvent.hotelId, data.title, eventId) }),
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

export const deleteEvent = async (eventId: string) => {
    await prisma.event.delete({
        where: { id: eventId },
    });
};

export const approveEvent = async (eventId: string) => {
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

    const approvedStatus = await getStatusByName(EventStatusName.APPROVED);
    const event = await prisma.event.update({
        where: { id: eventId },
        data: { statusId: approvedStatus.id },
        include: eventInclude,
    });

    return serializeEvent(event);
};

export const publishEvent = async (eventId: string) => {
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

    const scheduledStatus = await getStatusByName(EventStatusName.SCHEDULED);
    const event = await prisma.event.update({
        where: { id: eventId },
        data: { statusId: scheduledStatus.id },
        include: eventInclude,
    });

    return serializeEvent(event);
};

export const archiveEvent = async (eventId: string) => {
    const archivedStatus = await getStatusByName(EventStatusName.ARCHIVED);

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
