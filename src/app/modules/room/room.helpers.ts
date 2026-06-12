import { AppError } from '@/app/utils';
import { prisma } from '@/lib/prisma';
import type { Room } from '@modules/room/room-unit/room-unit.interface';
import type { RoomType, RoomTypeAmenityJoined } from '@modules/room/root/room-type.interface';
import type { Request } from 'express';
import { StatusCodes } from 'http-status-codes';

export const toSlug = (name: string) =>
    name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');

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

export async function assertRoomType(hotelId: string, id: string, include?: any) {
    const rt = await prisma.roomType.findFirst({ where: { id, hotelId }, include });
    if (!rt) throw new AppError(StatusCodes.NOT_FOUND, 'Room type not found or access denied');
    return rt;
}

export async function assertRoom(hotelId: string, id: string, include?: any) {
    const r = await prisma.room.findFirst({ where: { id, roomType: { hotelId } }, include });
    if (!r) throw new AppError(StatusCodes.NOT_FOUND, 'Room not found or access denied');
    return r;
}

// ─── Controller Helpers ───────────────────────────────────────────────────────

export async function getHotelId(req: Request): Promise<string> {
    if (req.contextHotelId) {
        return req.contextHotelId;
    }
    const userId = req.user?.id;
    if (!userId) throw new AppError(StatusCodes.UNAUTHORIZED, 'Authentication required');

    const staff = await prisma.staffMember.findFirst({
        where: { userId, isActive: true },
        select: { hotelId: true },
        orderBy: { invitedAt: 'asc' },
    });

    if (!staff) {
        throw new AppError(StatusCodes.FORBIDDEN, 'User is not associated with any hotel');
    }

    return staff.hotelId;
}
