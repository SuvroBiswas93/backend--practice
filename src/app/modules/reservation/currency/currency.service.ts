import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import type { CreateCurrencyInput, CurrencyListQuery, UpdateCurrencyInput } from './currency.interface';

// ─── Shared include block for full currency details ───────────────────────────

const currencyInclude = {} satisfies Prisma.CurrencyInclude;

// ─── Get All Currencies ─────────────────────────────────────────────────────

export const getCurrencies = async (query: CurrencyListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.CurrencyWhereInput = {
        ...(query.hotelId && { hotelId: query.hotelId } as any),
        ...(query.search && {
            OR: [
                { currencyType: { contains: query.search, mode: 'insensitive' } },
                { currency: { contains: query.search, mode: 'insensitive' } },
            ],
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

// ─── Get Currency by ID ──────────────────────────────────────────────────────

export const getCurrencyById = async (currencyId: string) => {
    return prisma.currency.findUnique({
        where: { id: currencyId },
        include: currencyInclude,
    });
};

// ─── Create Currency ─────────────────────────────────────────────────────────

export const createCurrency = async (data: CreateCurrencyInput) => {
    // Verify hotel exists
    const hotel = await prisma.hotel.findUnique({
        where: { id: data.hotelId },
        select: { id: true, name: true },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }

    // Check if currency already exists for this hotel (hotelId is unique)
    // const existingCurrency = await prisma.currency.findUnique({
    //     where: { hotelId: data.hotelId } as any,
    // });

    // if (existingCurrency) {
    //     throw new Error('Currency already exists for this hotel');
    // }

    return prisma.currency.create({
        data: {
            hotelId: { connect: { id: data.hotelId } },
            currencyType: data.currencyType,
            currency: data.currency,
        } as Prisma.CurrencyUncheckedCreateInput,
        // include: currencyInclude,
    });
};

// ─── Update Currency ─────────────────────────────────────────────────────────

export const updateCurrency = async (currencyId: string, data: UpdateCurrencyInput) => {
    const currency = await prisma.currency.findUnique({
        where: { id: currencyId },
        select: { id: true },
    });

    if (!currency) {
        throw new Error('Currency not found');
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

// ─── Delete Currency ─────────────────────────────────────────────────────────

export const deleteCurrency = async (currencyId: string) => {
    const currency = await prisma.currency.findUnique({
        where: { id: currencyId },
        select: { id: true },
    });

    if (!currency) {
        throw new Error('Currency not found');
    }

    await prisma.currency.delete({
        where: { id: currencyId },
    });
};

// ─── Service Object ───────────────────────────────────────────────────────────

export const currencyService = {
    getCurrencies,
    getCurrencyById,
    createCurrency,
    updateCurrency,
    deleteCurrency,
};

