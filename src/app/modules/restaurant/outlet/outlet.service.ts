import { prisma } from '@/lib/prisma';
import { type CreateOutletInput, type UpdateOutletInput } from './outlet.interface';

export const createOutlet = async (hotelId: string, data: CreateOutletInput) => {
    return prisma.outlet.create({
        data: {
            hotelId,
            name: data.name,
            isActive: data.isActive ?? true,
        },
    });
};

export const getOutletsForList = async (hotelId: string) => {
    return prisma.outlet.findMany({
        where: { hotelId },
        select: { id: true, name: true, isActive: true },
    });
};

export const getOutletById = async (hotelId: string, outletId: string) => {
    return prisma.outlet.findFirst({
        where: { id: outletId, hotelId },
    });
};

export const updateOutlet = async (
    hotelId: string,
    outletId: string,
    data: UpdateOutletInput
) => {
    const outlet = await prisma.outlet.findFirst({
        where: { id: outletId, hotelId },
    });

    if (!outlet) {
        throw new Error('Restaurant outlet not found or access denied');
    }

    return prisma.outlet.update({
        where: { id: outletId },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
    });
};

export const toggleOutletStatus = async (
    hotelId: string,
    outletId: string,
    isActive: boolean
) => {
    return updateOutlet(hotelId, outletId, { isActive });
};
