import { prisma } from '@/lib/prisma';
import type { RoomTypeAmenityJoined } from './amenity.interface';
import { mapAmenity, assertRoomType } from '@modules/room/room.helpers';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';

export async function listAmenities() {
    return prisma.amenity.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] });
}

export async function addAmenityToRoomType(hotelId: string, roomTypeId: string, amenityId: string): Promise<RoomTypeAmenityJoined> {
    await assertRoomType(hotelId, roomTypeId);
    const amenity = await prisma.amenity.findUnique({ where: { id: amenityId } });
    if (!amenity) throw new AppError(StatusCodes.NOT_FOUND, 'Amenity not found');
    return mapAmenity(await prisma.roomTypeAmenity.create({ data: { roomTypeId, amenityId }, include: { amenity: true } }))!;
}

export async function removeAmenityFromRoomType(hotelId: string, roomTypeId: string, amenityId: string): Promise<void> {
    await assertRoomType(hotelId, roomTypeId);
    const link = await prisma.roomTypeAmenity.findUnique({ where: { roomTypeId_amenityId: { roomTypeId, amenityId } } });
    if (!link) throw new AppError(StatusCodes.NOT_FOUND, 'Amenity link not found');
    await prisma.roomTypeAmenity.delete({ where: { id: link.id } });
}
