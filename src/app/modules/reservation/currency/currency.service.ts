import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import type { CreateCurrencyInput, CurrencyListQuery, UpdateCurrencyInput } from './currency.interface';

const currencyInclude = {} satisfies Prisma.CurrencyInclude;

const assertCurrencyBelongsToHotel = async (currencyId: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.currency.findUnique({
            where: { id: currencyId },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Currency not found');
        return exists;
    }

    const currency = await prisma.currency.findFirst({
        where: {
            id: currencyId,
            hotelId: { some: { id: hotelId } },
        },
        select: { id: true },
    });

    if (!currency) {
        throw new AppError(404, 'Currency not found');
    }

    return currency;
};

export const getCurrencies = async (hotelId: string | null, query: CurrencyListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.CurrencyWhereInput = {
        ...(hotelId && { hotelId: { some: { id: hotelId } } }),
        ...(query.search && {
            OR: [{ currencyType: { contains: query.search, mode: 'insensitive' } }, { currency: { contains: query.search, mode: 'insensitive' } }],
        }),
    };

    const [currencies, total] = await Promise.all([
        prisma.currency.findMany({
            where: whereConditions,
            include: currencyInclude,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
        }),
        prisma.currency.count({ where: whereConditions }),
    ]);

    return {
        data: currencies,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getCurrencyById = async (currencyId: string, hotelId: string | null) => {
    await assertCurrencyBelongsToHotel(currencyId, hotelId);

    return prisma.currency.findUnique({
        where: { id: currencyId },
        include: currencyInclude,
    });
};

export const createCurrency = async (hotelId: string, data: CreateCurrencyInput) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true, name: true },
    });

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    return prisma.currency.create({
        data: {
            hotelId: { connect: { id: hotelId } },
            currencyType: data.currencyType,
            currency: data.currency,
        },
        include: currencyInclude,
    });
};

export const updateCurrency = async (currencyId: string, hotelId: string | null, data: UpdateCurrencyInput) => {
    await assertCurrencyBelongsToHotel(currencyId, hotelId);

    const currency = await prisma.currency.findUnique({
        where: { id: currencyId },
        select: { id: true },
    });

    if (!currency) {
        throw new AppError(404, 'Currency not found');
    }

    const updateData: Prisma.CurrencyUncheckedUpdateInput = {
        ...(data.currencyType !== undefined && { currencyType: data.currencyType }),
        ...(data.currency !== undefined && { currency: data.currency }),
    };

    return prisma.currency.update({
        where: { id: currencyId },
        data: updateData,
        include: currencyInclude,
    });
};

export const deleteCurrency = async (currencyId: string, hotelId: string | null) => {
    await assertCurrencyBelongsToHotel(currencyId, hotelId);

    const currency = await prisma.currency.findUnique({
        where: { id: currencyId },
        select: { id: true },
    });

    if (!currency) {
        throw new AppError(404, 'Currency not found');
    }

    await prisma.currency.delete({
        where: { id: currencyId },
    });
};

export const currencyService = {
    getCurrencies,
    getCurrencyById,
    createCurrency,
    updateCurrency,
    deleteCurrency,
};
