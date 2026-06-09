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

const assertEventBelongsToHotel = async (eventId: string, hotelId: string) => {
    const event = await prisma.event.findFirst({
        where: { id: eventId, hotelId },
        select: { id: true },
    });

    if (!event) {
        throw new AppError(404, 'Event not found');
    }

    return event;
};

const assertGalleryBelongsToHotel = async (galleryId: string, hotelId: string) => {
    const gallery = await prisma.eventGallery.findUnique({
        where: { id: galleryId },
        include: { event: { select: { hotelId: true } } },
    });

    if (!gallery || gallery.event.hotelId !== hotelId) {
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

export const getGalleries = async (hotelId: string, query: EventGalleryListQuery) => {
    return prisma.eventGallery.findMany({
        where: {
            event: { hotelId },
            ...(query.eventId && { eventId: query.eventId }),
        },
        include: galleryInclude,
        orderBy: { id: 'asc' },
    });
};

export const getGalleryById = async (galleryId: string, hotelId: string) => {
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

export const updateGallery = async (galleryId: string, hotelId: string, data: UpdateEventGalleryInput) => {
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

export const deleteGallery = async (galleryId: string, hotelId: string) => {
    await assertGalleryBelongsToHotel(galleryId, hotelId);

    return prisma.eventGallery.delete({
        where: { id: galleryId },
    });
};
