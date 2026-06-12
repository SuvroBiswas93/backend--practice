import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../generated/prisma/client';
import type { CreateFacilityInput, FacilityListQuery, UpdateFacilityInput } from './facility.interface';

const facilitySelect = {
    id: true,
    hotelId: true,
    name: true,
} satisfies Prisma.FacilitySelect;

const ensureUniqueName = async (hotelId: string, name: string, excludeId?: string) => {
    const existing = await prisma.facility.findFirst({
        where: {
            hotelId,
            name,
            ...(excludeId && { NOT: { id: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Facility with this name already exists for this hotel');
    }
};

const assertFacilityBelongsToHotel = async (id: string, hotelId: string) => {
    const facility = await prisma.facility.findFirst({
        where: { id, hotelId },
        select: facilitySelect,
    });

    if (!facility) {
        throw new AppError(404, 'Facility not found');
    }

    return facility;
};

export const createFacility = async (hotelId: string, data: CreateFacilityInput) => {
    await ensureUniqueName(hotelId, data.name);

    const createData: Prisma.FacilityUncheckedCreateInput = {
        hotelId,
        name: data.name,
    };

    return prisma.facility.create({
        data: createData,
        select: facilitySelect,
    });
};

export const getFacilities = async (hotelId: string, query: FacilityListQuery) => {
    return prisma.facility.findMany({
        where: {
            hotelId,
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        select: facilitySelect,
        orderBy: { name: 'asc' },
    });
};

export const getFacilityById = async (id: string, hotelId: string) => {
    return assertFacilityBelongsToHotel(id, hotelId);
};

export const updateFacility = async (id: string, hotelId: string, data: UpdateFacilityInput) => {
    await assertFacilityBelongsToHotel(id, hotelId);

    if (data.name) {
        await ensureUniqueName(hotelId, data.name, id);
    }

    const updateData: Prisma.FacilityUncheckedUpdateInput = {
        ...(data.name && { name: data.name }),
    };

    return prisma.facility.update({
        where: { id },
        data: updateData,
        select: facilitySelect,
    });
};

export const deleteFacility = async (id: string, hotelId: string) => {
    await assertFacilityBelongsToHotel(id, hotelId);

    return prisma.facility.delete({
        where: { id },
    });
};

export const facilityService = {
    createFacility,
    getFacilities,
    getFacilityById,
    updateFacility,
    deleteFacility,
};
