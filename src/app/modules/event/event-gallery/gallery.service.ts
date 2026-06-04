import { prisma } from '@/lib/prisma';
import type { CreateEventGalleryInput, EventGalleryListQuery, UpdateEventGalleryInput } from './gallery.interface';
import { AppError } from '@/app/utils/errors/AppError';

const galleryInclude = {
    event: {
        select: {
            id: true,
            title: true,
            slug: true,
        },
    },
};

const ensureEventExists = async (eventId: string) => {
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: { id: true },
    });

    if (!event) {
        throw new AppError(404, 'Event not found');
    }
};

export const createGallery = async (data: CreateEventGalleryInput) => {
    await ensureEventExists(data.eventId);

    return prisma.eventGallery.create({
        data: {
            eventId: data.eventId,
            image: data.image,
        },
        include: galleryInclude,
    });
};

export const getGalleries = async (query: EventGalleryListQuery) => {
    return prisma.eventGallery.findMany({
        where: {
            ...(query.eventId && { eventId: query.eventId }),
        },
        include: galleryInclude,
        orderBy: { id: 'asc' },
    });
};

export const getGalleryById = async (galleryId: string) => {
    const gallery = await prisma.eventGallery.findUnique({
        where: { id: galleryId },
        include: galleryInclude,
    });

    if (!gallery) {
        throw new AppError(404, 'Gallery not found');
    }

    return gallery;
};

export const updateGallery = async (galleryId: string, data: UpdateEventGalleryInput) => {
    await getGalleryById(galleryId);

    if (data.eventId) {
        await ensureEventExists(data.eventId);
    }

    return prisma.eventGallery.update({
        where: { id: galleryId },
        data: {
            ...(data.eventId && { eventId: data.eventId }),
            ...(data.image && { image: data.image }),
        },
        include: galleryInclude,
    });
};

export const deleteGallery = async (galleryId: string) => {
    await getGalleryById(galleryId);

    return prisma.eventGallery.delete({
        where: { id: galleryId },
    });
};
