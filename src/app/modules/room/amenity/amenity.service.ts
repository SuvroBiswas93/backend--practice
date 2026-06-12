import { prisma } from '@db';
import { AppError } from '@utils';
import type { RoomTypeAmenityJoined } from './amenity.interface';
import { mapAmenity, assertRoomType } from '../room.helpers';

const assertAmenityExists = async (amenityId: string) => {
    const amenity = await prisma.amenity.findUnique({
        where: { id: amenityId },
        select: { id: true },
    });

    if (!amenity) {
        throw new AppError(404, 'Amenity not found');
    }

    return amenity;
};

const assertAmenityNotLinked = async (roomTypeId: string, amenityId: string) => {
    const link = await prisma.roomTypeAmenity.findUnique({
        where: { roomTypeId_amenityId: { roomTypeId, amenityId } },
    });

    if (link) {
        throw new AppError(409, 'Amenity is already linked to this room type');
    }

    return link;
};

export const listAmenities = async (search?: string) => {
    return prisma.amenity.findMany({
        where: {
            ...(search && { name: { contains: search, mode: 'insensitive' } }),
        },
        orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
};

export const addAmenityToRoomType = async (hotelId: string, roomTypeId: string, amenityId: string): Promise<RoomTypeAmenityJoined> => {
    await assertRoomType(hotelId, roomTypeId);
    await assertAmenityExists(amenityId);
    await assertAmenityNotLinked(roomTypeId, amenityId);

    const link = await prisma.roomTypeAmenity.create({
        data: { roomTypeId, amenityId },
        include: { amenity: true },
    });

    return mapAmenity(link)!;
};

export const removeAmenityFromRoomType = async (hotelId: string, roomTypeId: string, amenityId: string): Promise<void> => {
    await assertRoomType(hotelId, roomTypeId);

    const link = await prisma.roomTypeAmenity.findUnique({
        where: { roomTypeId_amenityId: { roomTypeId, amenityId } },
    });

    if (!link) {
        throw new AppError(404, 'Amenity link not found');
    }

    await prisma.roomTypeAmenity.delete({
        where: { id: link.id },
    });
};

export const amenityService = {
    listAmenities,
    addAmenityToRoomType,
    removeAmenityFromRoomType,
};
