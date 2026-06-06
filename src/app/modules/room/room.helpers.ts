import { prisma } from '@/lib/prisma';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';
import type { Request } from 'express';
import type { RoomType, RoomTypeAmenityJoined } from '@modules/room/root/room-type.interface';
import type { Room } from '@modules/room/room-unit/room-unit.interface';

export const toSlug = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

export function mapAmenity(a: any): RoomTypeAmenityJoined | null {
    return a.amenity ? {
        id: a.id, roomTypeId: a.roomTypeId, amenityId: a.amenityId,
        amenity: { id: a.amenity.id, name: a.amenity.name, slug: a.amenity.slug, icon: a.amenity.icon ?? null, category: a.amenity.category },
    } : null;
}

export function mapRoomType(rt: any): RoomType {
    return {
        ...rt,
        rooms: rt.rooms?.map(mapRoom),
        amenities: rt.amenities?.map(mapAmenity).filter(Boolean) as RoomTypeAmenityJoined[] | undefined ?? [],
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

// ─── Dev Hotel Seeding ────────────────────────────────────────────────────────

let _ensureDevHotelCache: string | null = null;
const DEV_HOTEL_SLUG = 'dev-hotel';
const DEV_OWNER_EMAIL = 'dev@hotel.com';

export async function ensureDevHotel(): Promise<string> {
    if (_ensureDevHotelCache) return _ensureDevHotelCache;
    let hotel = await prisma.hotel.findUnique({ where: { slug: DEV_HOTEL_SLUG } });
    if (!hotel) {
        const owner = await prisma.user.upsert({
            where: { email: DEV_OWNER_EMAIL },
            update: {},
            create: { email: DEV_OWNER_EMAIL, password: 'devpassword123', firstName: 'Dev', lastName: 'Owner', role: 'HOTEL_OWNER', status: 'ACTIVE', emailVerified: true },
        });
        hotel = await prisma.hotel.upsert({
            where: { slug: DEV_HOTEL_SLUG },
            update: {},
            create: { slug: DEV_HOTEL_SLUG, name: 'Dev Hotel' },
        });
        await prisma.staffMember.upsert({
            where: { hotelId_userId: { hotelId: hotel.id, userId: owner.id } },
            update: {},
            create: { hotelId: hotel.id, userId: owner.id, role: 'HOTEL_OWNER' },
        });
    }
    _ensureDevHotelCache = hotel.id;
    return hotel.id;
}

// ─── Controller Helpers ───────────────────────────────────────────────────────

let _getHotelIdCache: string | null = null;

export async function getHotelId(req: Request): Promise<string> {
    const fromUser = (req as any).user?.hotelId;
    if (fromUser) return fromUser;
    if (!_getHotelIdCache) _getHotelIdCache = await ensureDevHotel();
    return _getHotelIdCache;
}
