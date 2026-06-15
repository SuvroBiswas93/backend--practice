import { prisma } from '@db';
import { AppError } from '@utils';
import type { Room } from './room-unit/room-unit.interface';
import type { RoomType, RoomTypeAmenityJoined } from './root/room-type.interface';

export function mapAmenity(a: any): RoomTypeAmenityJoined | null {
    return a.amenity
        ? {
              id: a.id,
              roomTypeId: a.roomTypeId,
              amenityId: a.amenityId,
              amenity: { id: a.amenity.id, name: a.amenity.name, slug: a.amenity.slug, icon: a.amenity.icon ?? null, category: a.amenity.category },
          }
        : null;
}

export function mapRoomType(rt: any): RoomType {
    return {
        ...rt,
        rooms: rt.rooms?.map(mapRoom),
        amenities: (rt.amenities?.map(mapAmenity).filter(Boolean) as RoomTypeAmenityJoined[] | undefined) ?? [],
        _count: rt._count ?? undefined,
    };
}

export function mapRoom(r: any): Room {
    return { id: r.id, roomTypeId: r.roomTypeId, number: r.number, floor: r.floor, createdAt: r.createdAt, updatedAt: r.updatedAt };
}

export const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED'];

export async function assertRoomType(hotelId: string | null, id: string, include?: any) {
    if (!hotelId) {
        const rt = await prisma.roomType.findUnique({ where: { id }, include });
        if (!rt) throw new AppError(404, 'Room type not found or access denied');
        return rt;
    }
    const rt = await prisma.roomType.findFirst({ where: { id, hotelId }, include });
    if (!rt) throw new AppError(404, 'Room type not found or access denied');
    return rt;
}

export async function assertRoom(hotelId: string | null, id: string, include?: any) {
    if (!hotelId) {
        const r = await prisma.room.findUnique({ where: { id }, include });
        if (!r) throw new AppError(404, 'Room not found or access denied');
        return r;
    }
    const r = await prisma.room.findFirst({ where: { id, roomType: { hotelId } }, include });
    if (!r) throw new AppError(404, 'Room not found or access denied');
    return r;
}
