import { prisma } from '@/lib/prisma';
import type { CreateRoomTypeInput, UpdateRoomTypeInput, RoomType, RoomTypeListItem } from './room-type.interface';
import { toSlug, mapRoomType, assertRoomType, ACTIVE_STATUSES } from '@modules/room/room.helpers';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';

export async function createRoomType(hotelId: string, data: CreateRoomTypeInput): Promise<RoomType> {
    let slug = toSlug(data.name);
    const existing = await prisma.roomType.findFirst({ where: { hotelId, slug } });
    if (existing) {
        const siblings = await prisma.roomType.findMany({
            where: { hotelId, slug: { startsWith: slug } },
            select: { slug: true },
        });
        const used = new Set(siblings.map((r) => r.slug));
        let i = 1;
        while (used.has(`${slug}-${i}`)) i++;
        slug = `${slug}-${i}`;
    }
    const roomType = await prisma.roomType.create({
        data: { hotelId, name: data.name, slug, sizeSqf: data.sizeSqf ?? null, pax: data.pax },
        include: { amenities: { include: { amenity: true } }, _count: { select: { rooms: true, amenities: true } } },
    });
    return mapRoomType(roomType);
}

export async function getRoomTypes(hotelId: string): Promise<RoomTypeListItem[]> {
    const roomTypes = await prisma.roomType.findMany({
        where: { hotelId },
        orderBy: { name: 'asc' },
        include: {
            _count: { select: { rooms: true, amenities: true } },
            rooms: { include: { images: { take: 1, orderBy: { url: 'asc' } } }, take: 1 },
        },
    });
    return roomTypes.map((rt) => ({
        id: rt.id,
        name: rt.name,
        slug: rt.slug,
        sizeSqf: rt.sizeSqf ?? null,
        pax: rt.pax,
        roomCount: rt._count.rooms,
        amenityCount: rt._count.amenities,
        thumbnailUrl: rt.rooms?.[0]?.images?.[0]?.url ?? null,
    }));
}

export async function getRoomTypeById(hotelId: string, roomTypeId: string): Promise<RoomType | null> {
    const roomType = await prisma.roomType.findFirst({
        where: { id: roomTypeId, hotelId },
        include: {
            amenities: { include: { amenity: true } },
            rooms: { include: { images: true }, orderBy: { floor: 'asc' } },
            _count: { select: { rooms: true, amenities: true } },
        },
    });
    return roomType ? mapRoomType(roomType) : null;
}

export async function updateRoomType(hotelId: string, roomTypeId: string, data: UpdateRoomTypeInput): Promise<RoomType> {
    await assertRoomType(hotelId, roomTypeId);
    const updateData: any = { ...data };
    if (data.name) {
        let slug = toSlug(data.name);
        const existing = await prisma.roomType.findFirst({ where: { hotelId, slug, id: { not: roomTypeId } } });
        if (existing) {
            const siblings = await prisma.roomType.findMany({
                where: { hotelId, slug: { startsWith: slug }, id: { not: roomTypeId } },
                select: { slug: true },
            });
            const used = new Set(siblings.map((r) => r.slug));
            let i = 1;
            while (used.has(`${slug}-${i}`)) i++;
            slug = `${slug}-${i}`;
        }
        updateData.slug = slug;
    }
    const roomType = await prisma.roomType.update({
        where: { id: roomTypeId },
        data: updateData,
        include: { amenities: { include: { amenity: true } }, _count: { select: { rooms: true, amenities: true } } },
    });
    return mapRoomType(roomType);
}

export async function deleteRoomType(hotelId: string, roomTypeId: string): Promise<void> {
    const existing = await assertRoomType(hotelId, roomTypeId, {
        rooms: { include: { reservationRooms: { where: { reservation: { reservationStatus: { in: ACTIVE_STATUSES } } }, take: 1 } } },
    });
    if (existing.rooms?.some((r: any) => r.reservationRooms.length > 0)) throw new AppError(StatusCodes.CONFLICT, 'Cannot delete room type with active reservations');
    await prisma.roomType.delete({ where: { id: roomTypeId } });
}
