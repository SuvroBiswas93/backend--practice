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

const ensureHallExists = async (hallId: string) => {
    const hall = await prisma.eventHall.findUnique({
        where: { id: hallId },
        select: { id: true },
    });

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }
};

export const createEventHallPricing = async (data: CreateEventHallPricingInput) => {
    await ensureHallExists(data.hallId);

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

export const getEventHallPricings = async (query: EventHallPricingListQuery) => {
    return prisma.eventHallPricing.findMany({
        where: {
            ...(query.hallId && { hallId: query.hallId }),
            ...(query.priceType && { priceType: query.priceType }),
        },
        include: hallInclude,
        orderBy: { name: 'asc' },
    });
};

export const getEventHallPricingById = async (pricingId: string) => {
    const pricing = await prisma.eventHallPricing.findUnique({
        where: { id: pricingId },
        include: hallInclude,
    });

    if (!pricing) {
        throw new AppError(404, 'Event hall pricing not found');
    }

    return pricing;
};

export const updateEventHallPricing = async (pricingId: string, data: UpdateEventHallPricingInput) => {
    await getEventHallPricingById(pricingId);

    if (data.hallId) {
        await ensureHallExists(data.hallId);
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

export const deleteEventHallPricing = async (pricingId: string) => {
    await getEventHallPricingById(pricingId);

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
