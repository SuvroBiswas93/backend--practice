import { prisma } from '@db';
import type { CreateEventHallPricingInput, EventHallPricingListQuery, UpdateEventHallPricingInput } from './event-hall-pricing.interface';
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

const assertPricingBelongsToHotel = async (pricingId: string, hotelId: string | null) => {
    const pricing = await prisma.eventHallPricing.findUnique({
        where: { id: pricingId },
        include: { hall: { select: { hotelId: true } } },
    });

    if (!pricing) {
        throw new AppError(404, 'Event hall pricing not found');
    }

    if (hotelId && pricing.hall.hotelId !== hotelId) {
        throw new AppError(404, 'Event hall pricing not found');
    }

    return pricing;
};

export const createEventHallPricing = async (hotelId: string, data: CreateEventHallPricingInput) => {
    await assertHallBelongsToHotel(data.hallId, hotelId);

    return prisma.eventHallPricing.create({
        data: {
            hallId: data.hallId,
            name: data.name,
            priceType: data.priceType,
            amount: data.amount,
        },
        include: hallInclude,
    });
};

export const getEventHallPricings = async (hotelId: string | null, query: EventHallPricingListQuery) => {
    return prisma.eventHallPricing.findMany({
        where: {
            ...(hotelId && { hall: { hotelId } }),
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.priceType && { priceType: query.priceType }),
        },
        include: hallInclude,
        orderBy: { name: 'asc' },
    });
};

export const getEventHallPricingById = async (pricingId: string, hotelId: string | null) => {
    const pricing = await assertPricingBelongsToHotel(pricingId, hotelId);

    return {
        ...pricing,
        hall: pricing.hall,
    };
};

export const updateEventHallPricing = async (pricingId: string, hotelId: string | null, data: UpdateEventHallPricingInput) => {
    await assertPricingBelongsToHotel(pricingId, hotelId);

    if (data.hallId) {
        await assertHallBelongsToHotel(data.hallId, hotelId);
    }

    return prisma.eventHallPricing.update({
        where: { id: pricingId },
        data: {
            ...(data.hallId && { hallId: data.hallId }),
            ...(data.name && { name: data.name }),
            ...(data.priceType && { priceType: data.priceType }),
            ...(data.amount !== undefined && { amount: data.amount }),
        },
        include: hallInclude,
    });
};

export const deleteEventHallPricing = async (pricingId: string, hotelId: string | null) => {
    await assertPricingBelongsToHotel(pricingId, hotelId);

    return prisma.eventHallPricing.delete({
        where: { id: pricingId },
    });
};

export const eventHallPricingService = {
    createEventHallPricing,
    getEventHallPricings,
    getEventHallPricingById,
    updateEventHallPricing,
    deleteEventHallPricing,
};
