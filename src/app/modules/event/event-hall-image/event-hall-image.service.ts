import { prisma } from '@db';
import type { CreateEventHallImageInput, EventHallImageListQuery, UpdateEventHallImageInput } from './event-hall-image.interface';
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

export const createEventHallImage = async (data: CreateEventHallImageInput) => {
    await ensureHallExists(data.hallId);

    return prisma.eventHallImage.create({
        data: {
            hallId: data.hallId,
            imageUrl: data.imageUrl,
        },
        include: hallInclude,
    });
};

export const getEventHallImages = async (query: EventHallImageListQuery) => {
    return prisma.eventHallImage.findMany({
        where: {
            ...(query.hallId && { hallId: query.hallId }),
        },
        include: hallInclude,
        orderBy: { id: 'asc' },
    });
};

export const getEventHallImageById = async (imageId: string) => {
    const image = await prisma.eventHallImage.findUnique({
        where: { id: imageId },
        include: hallInclude,
    });

    if (!image) {
        throw new AppError(404, 'Event hall image not found');
    }

    return image;
};

export const updateEventHallImage = async (imageId: string, data: UpdateEventHallImageInput) => {
    await getEventHallImageById(imageId);

    if (data.hallId) {
        await ensureHallExists(data.hallId);
    }

    return prisma.eventHallImage.update({
        where: { id: imageId },
        data: {
            ...(data.hallId && { hallId: data.hallId }),
            ...(data.imageUrl && { imageUrl: data.imageUrl }),
        },
        include: hallInclude,
    });
};

export const deleteEventHallImage = async (imageId: string) => {
    await getEventHallImageById(imageId);

    return prisma.eventHallImage.delete({
        where: { id: imageId },
    });
};

export const eventHallImageService = {
    createEventHallImage,
    getEventHallImages,
    getEventHallImageById,
    updateEventHallImage,
    deleteEventHallImage,
};
