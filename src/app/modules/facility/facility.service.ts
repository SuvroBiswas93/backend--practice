import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../generated/prisma/client';
import type { CreateFacilityInput, FacilityListQuery, UpdateFacilityInput } from './facility.interface';

const facilitySelect = {
    id: true,
    hotelId: true,
    name: true,
} satisfies Prisma.FacilitySelect;

const ensureUniqueName = async (hotelId: string | null, name: string, excludeId?: string) => {
    const where: Prisma.FacilityWhereInput = {
        name,
        ...(excludeId && { NOT: { id: excludeId } }),
    };

    if (hotelId) {
        where.hotelId = hotelId;
    }

    const existing = await prisma.facility.findFirst({
        where,
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Facility with this name already exists' + (hotelId ? ' for this hotel' : ''));
    }
};

const assertFacilityBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.facility.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Facility not found');
        return exists;
    }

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

export const getFacilities = async (hotelId: string | null, query: FacilityListQuery) => {
    return prisma.facility.findMany({
        where: {
            ...(hotelId && { hotelId }),
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        select: facilitySelect,
        orderBy: { name: 'asc' },
    });
};

export const getFacilityById = async (id: string, hotelId: string | null) => {
    await assertFacilityBelongsToHotel(id, hotelId);

    return prisma.facility.findUnique({
        where: { id },
        select: facilitySelect,
    });
};

export const updateFacility = async (id: string, hotelId: string | null, data: UpdateFacilityInput) => {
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

export const deleteFacility = async (id: string, hotelId: string | null) => {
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
