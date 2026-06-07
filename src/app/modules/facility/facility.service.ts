import { prisma } from '@/lib/prisma';
import type { Prisma } from '../../../generated/prisma/client';
import { type CreateFacilityInput, type FacilityListQuery, type UpdateFacilityInput } from './facility.interface';

const ensureHotelExists = async (hotelId: string) => {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true },
    });

    if (!hotel) {
        throw new Error('Hotel not found');
    }
};

export const createFacility = async (data: CreateFacilityInput) => {
    await ensureHotelExists(data.hotelId);

    const createData: Prisma.FacilityUncheckedCreateInput = {
        hotelId: data.hotelId,
        type: data.type,
        title: data.title,
        priceType: data.priceType,
        price: data.price,
    };

    return prisma.facility.create({
        data: createData,
        include: {
            hotel: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });
};

export const getFacilities = async (query: FacilityListQuery & { page?: number; limit?: number; search?: string }) => {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const whereConditions: Prisma.FacilityWhereInput = {
        ...(query.hotelId && { hotelId: query.hotelId }),
        ...(query.type && { type: query.type }),
        ...(query.search && {
            title: { contains: query.search, mode: 'insensitive' }
        }),
    };

    const [facilities, total] = await Promise.all([
        prisma.facility.findMany({
            where: whereConditions,
            skip,
            take: limit,
            include: {
                hotel: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
        }),
        prisma.facility.count({ where: whereConditions }),
    ]);

    return {
        data: facilities,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getFacilityById = async (facilityId: string) => {
    return prisma.facility.findUnique({
        where: { id: facilityId },
        include: {
            hotel: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });
};

export const updateFacility = async (facilityId: string, data: UpdateFacilityInput) => {
    const currentFacility = await prisma.facility.findUnique({
        where: { id: facilityId },
    });

    if (!currentFacility) {
        throw new Error('Facility not found');
    }

    const updateData: Prisma.FacilityUncheckedUpdateInput = {
        ...(data.type && { type: data.type }),
        ...(data.title && { title: data.title }),
        ...(data.priceType && { priceType: data.priceType }),
        ...(data.price !== undefined && { price: data.price }),
    };

    return prisma.facility.update({
        where: { id: facilityId },
        data: updateData,
        include: {
            hotel: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });
};

export const deleteFacility = async (facilityId: string) => {
    const facility = await prisma.facility.findUnique({
        where: { id: facilityId },
    });

    if (!facility) {
        throw new Error('Facility not found');
    }

    await prisma.facility.delete({
        where: { id: facilityId },
    });
};

export const facilityService = {
    createFacility,
    getFacilities,
    getFacilityById,
    updateFacility,
    deleteFacility,
};
