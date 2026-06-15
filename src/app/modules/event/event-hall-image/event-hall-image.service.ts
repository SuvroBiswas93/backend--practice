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

const assertImageBelongsToHotel = async (imageId: string, hotelId: string | null) => {
    const image = await prisma.eventHallImage.findUnique({
        where: { id: imageId },
        include: { hall: { select: { hotelId: true } } },
    });

    if (!image) {
        throw new AppError(404, 'Event hall image not found');
    }

    if (hotelId && image.hall.hotelId !== hotelId) {
        throw new AppError(404, 'Event hall image not found');
    }

    return image;
};

export const createEventHallImage = async (hotelId: string, data: CreateEventHallImageInput) => {
    await assertHallBelongsToHotel(data.hallId, hotelId);

    return prisma.eventHallImage.create({
        data: {
            hallId: data.hallId,
            imageUrl: data.imageUrl,
        },
        include: hallInclude,
    });
};

export const getEventHallImages = async (hotelId: string | null, query: EventHallImageListQuery) => {
    return prisma.eventHallImage.findMany({
        where: {
            ...(hotelId && { hall: { hotelId } }),
            ...(query.hallId && { hallId: query.hallId }),
        },
        include: hallInclude,
        orderBy: { id: 'asc' },
    });
};

export const getEventHallImageById = async (imageId: string, hotelId: string | null) => {
    const image = await assertImageBelongsToHotel(imageId, hotelId);

    return {
        ...image,
        hall: image.hall,
    };
};

export const updateEventHallImage = async (imageId: string, hotelId: string | null, data: UpdateEventHallImageInput) => {
    await assertImageBelongsToHotel(imageId, hotelId);

    if (data.hallId) {
        await assertHallBelongsToHotel(data.hallId, hotelId);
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

export const deleteEventHallImage = async (imageId: string, hotelId: string | null) => {
    await assertImageBelongsToHotel(imageId, hotelId);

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
