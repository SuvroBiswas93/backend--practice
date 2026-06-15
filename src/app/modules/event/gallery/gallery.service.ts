import { prisma } from '@db';
import type { CreateEventGalleryInput, EventGalleryListQuery, UpdateEventGalleryInput } from './gallery.interface';
import { AppError } from '@utils';

const galleryInclude = {
    event: {
        select: {
            id: true,
            title: true,
            slug: true,
        },
    },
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

const assertGalleryBelongsToHotel = async (galleryId: string, hotelId: string | null) => {
    const gallery = await prisma.eventGallery.findUnique({
        where: { id: galleryId },
        include: { event: { select: { hotelId: true } } },
    });

    if (!gallery) {
        throw new AppError(404, 'Gallery not found');
    }

    if (hotelId && gallery.event.hotelId !== hotelId) {
        throw new AppError(404, 'Gallery not found');
    }

    return gallery;
};

export const createGallery = async (hotelId: string, data: CreateEventGalleryInput) => {
    await assertEventBelongsToHotel(data.eventId, hotelId);

    return prisma.eventGallery.create({
        data: {
            eventId: data.eventId,
            imageUrl: data.imageUrl,
        },
        include: galleryInclude,
    });
};

export const getGalleries = async (hotelId: string | null, query: EventGalleryListQuery) => {
    return prisma.eventGallery.findMany({
        where: {
            ...(hotelId && { event: { hotelId } }),
            ...(query.eventId && { eventId: query.eventId }),
        },
        include: galleryInclude,
        orderBy: { id: 'asc' },
    });
};

export const getGalleryById = async (galleryId: string, hotelId: string | null) => {
    await assertGalleryBelongsToHotel(galleryId, hotelId);

    const gallery = await prisma.eventGallery.findUnique({
        where: { id: galleryId },
        include: galleryInclude,
    });

    if (!gallery) {
        throw new AppError(404, 'Gallery not found');
    }

    return gallery;
};

export const updateGallery = async (galleryId: string, hotelId: string | null, data: UpdateEventGalleryInput) => {
    await assertGalleryBelongsToHotel(galleryId, hotelId);

    if (data.eventId) {
        await assertEventBelongsToHotel(data.eventId, hotelId);
    }

    return prisma.eventGallery.update({
        where: { id: galleryId },
        data: {
            ...(data.eventId && { eventId: data.eventId }),
            ...(data.imageUrl && { imageUrl: data.imageUrl }),
        },
        include: galleryInclude,
    });
};

export const deleteGallery = async (galleryId: string, hotelId: string | null) => {
    await assertGalleryBelongsToHotel(galleryId, hotelId);

    return prisma.eventGallery.delete({
        where: { id: galleryId },
    });
};
