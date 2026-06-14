import { prisma } from '@/lib/prisma';
import type { Room } from '@modules/room/room-unit/room-unit.interface';
import type { RoomType } from '@modules/room/root/room-type.interface';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';
import { BLOCKING_ROOM_STATUSES } from './availability.interface';
import type {
    HotelAvailabilityResult,
    NightRange,
    RoomAvailabilityResult,
    RoomTypeAvailabilityResult,
} from './availability.interface';

// mahi — convert YYYY-MM-DD checkIn/checkOut to a list of calendar night dates (inclusive on both ends: [checkIn, checkOut])
export function generateNightDates(checkIn: string, checkOut: string): Date[] {
    const dates: Date[] = [];
    const cursor = new Date(`${checkIn}T00:00:00.000Z`);
    const end = new Date(`${checkOut}T00:00:00.000Z`);
    while (cursor <= end) {
        dates.push(new Date(cursor));
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return dates;
}

// mahi — build a normalized NightRange from a checkIn/checkOut pair
export function buildNightRange(checkIn: string, checkOut: string): NightRange {
    return { checkIn, checkOut, nights: generateNightDates(checkIn, checkOut) };
}

// mahi — format a Date as "YYYY-MM-DD" key
const toDateKey = (d: Date): string => d.toISOString().split('T')[0]!;

// mahi — for the given roomIds + nights, return the set of roomIds that have at least one blocking row
const findBlockedRoomIds = async (roomIds: string[], nights: Date[]): Promise<Set<string>> => {
    if (roomIds.length === 0 || nights.length === 0) return new Set();
    const blocking = await prisma.roomAvailability.findMany({
        where: {
            roomId: { in: roomIds },
            date: { in: nights },
            status: { in: [...BLOCKING_ROOM_STATUSES] },
        },
        select: { roomId: true, date: true },
    });
    return new Set(blocking.map((r) => r.roomId));
};

// mahi — for a single room, return the list of nights it is unavailable on
const findConflictingDatesForRoom = async (roomId: string, nights: Date[]): Promise<string[]> => {
    if (nights.length === 0) return [];
    const conflicts = await prisma.roomAvailability.findMany({
        where: {
            roomId,
            date: { in: nights },
            status: { in: [...BLOCKING_ROOM_STATUSES] },
        },
        select: { date: true },
    });
    return conflicts.map((c) => toDateKey(c.date));
};

// ─── Public API ──────────────────────────────────────────────────────────────

// mahi — is the given room free for every night in the range?
export async function isRoomAvailable(roomId: string, nights: Date[]): Promise<boolean> {
    if (nights.length === 0) return true;
    const blocked = await findBlockedRoomIds([roomId], nights);
    return !blocked.has(roomId);
}

// mahi — detailed availability for a single room (used by admin / detail views)
export async function getRoomAvailability(roomId: string, nights: Date[]): Promise<RoomAvailabilityResult> {
    const conflictingDates = await findConflictingDatesForRoom(roomId, nights);
    return {
        roomId,
        available: conflictingDates.length === 0,
        conflictingDates,
    };
}

// mahi — for a single room type, partition its rooms into available vs conflicting for the range
export async function getRoomTypeAvailability(
    roomTypeId: string,
    nights: Date[],
): Promise<RoomTypeAvailabilityResult> {
    if (nights.length === 0) {
        const count = await prisma.room.count({ where: { roomTypeId } });
        return {
            roomTypeId,
            totalRooms: count,
            availableRoomIds: [],
            conflictingRoomIds: [],
            available: count > 0,
        };
    }

    const rooms = await prisma.room.findMany({
        where: { roomTypeId },
        select: { id: true },
    });
    const roomIds = rooms.map((r) => r.id);
    if (roomIds.length === 0) {
        return { roomTypeId, totalRooms: 0, availableRoomIds: [], conflictingRoomIds: [], available: false };
    }

    const blocked = await findBlockedRoomIds(roomIds, nights);
    const availableRoomIds: string[] = [];
    const conflictingRoomIds: string[] = [];
    for (const id of roomIds) {
        if (blocked.has(id)) conflictingRoomIds.push(id);
        else availableRoomIds.push(id);
    }

    return {
        roomTypeId,
        totalRooms: roomIds.length,
        availableRoomIds,
        conflictingRoomIds,
        available: availableRoomIds.length > 0,
    };
}

// mahi — all rooms of a hotel that are free for every night in the range
export async function getAvailableRooms(hotelId: string, nights: Date[]): Promise<Room[]> {
    if (nights.length === 0) {
        return prisma.room.findMany({
            where: { roomType: { hotelId } },
            orderBy: [{ floor: 'asc' }, { number: 'asc' }],
        });
    }

    const rooms = await prisma.room.findMany({
        where: { roomType: { hotelId } },
        orderBy: [{ floor: 'asc' }, { number: 'asc' }],
    });
    if (rooms.length === 0) return [];

    const blocked = await findBlockedRoomIds(
        rooms.map((r) => r.id),
        nights,
    );
    return rooms.filter((r) => !blocked.has(r.id));
}

// mahi — all room types of a hotel that have at least one free room for the range
export async function getAvailableRoomTypes(hotelId: string, nights: Date[]): Promise<RoomType[]> {
    const roomTypes = await prisma.roomType.findMany({
        where: { hotelId },
        orderBy: { name: 'asc' },
    });
    if (nights.length === 0) return roomTypes;
    if (roomTypes.length === 0) return [];

    const results = await Promise.all(
        roomTypes.map((rt) => getRoomTypeAvailability(rt.id, nights)),
    );
    return roomTypes.filter((_, i) => results[i]!.available);
}

// mahi — hotel-wide rollup: which rooms + which room types are bookable?
export async function getHotelAvailability(hotelId: string, nights: Date[]): Promise<HotelAvailabilityResult> {
    const roomTypes = await getAvailableRoomTypes(hotelId, nights);
    const availableRoomTypeIds = roomTypes.map((rt) => rt.id);

    const availableRooms = await getAvailableRooms(hotelId, nights);
    const availableRoomIds = availableRooms.map((r) => r.id);

    return { hotelId, availableRoomIds, availableRoomTypeIds };
}

// ─── Admin: per-day room status (merged from room-unit/room-status.service) ────

// mahi — per-night status reported by GET /rooms/status
export type RoomDayStatus = 'AVAILABLE' | 'BOOKED' | 'BLOCKED' | 'MAINTENANCE';

// mahi — a single night row inside a room's `days` array
export interface RoomDay {
    date: string;          // YYYY-MM-DD
    status: RoomDayStatus;
    reason: string | null;
}

// mahi — a single room + its per-day status for the given range
export interface RoomWithStatus {
    id: string;
    number: string;
    floor: number;
    roomType: { id: string; name: string; slug: string };
    days: RoomDay[];
}

// mahi — admin: GET /rooms/status — every room of a hotel with a per-day status array for [from, to]
export async function getRoomsWithStatus(hotelId: string, from: string, to: string): Promise<RoomWithStatus[]> {
    const nights = generateNightDates(from, to);
    if (nights.length === 0) return [];

    const rooms = await prisma.room.findMany({
        where: { roomType: { hotelId } },
        orderBy: [{ floor: 'asc' }, { number: 'asc' }],
        select: {
            id: true,
            number: true,
            floor: true,
            roomType: { select: { id: true, name: true, slug: true } },
        },
    });
    if (rooms.length === 0) return [];

    const rows = await prisma.roomAvailability.findMany({
        where: { roomId: { in: rooms.map((r) => r.id) }, date: { in: nights } },
        select: { roomId: true, date: true, status: true, reason: true },
    });

    const byRoom = new Map<string, Map<string, { status: RoomDayStatus; reason: string | null }>>();
    for (const r of rows) {
        if (!byRoom.has(r.roomId)) byRoom.set(r.roomId, new Map());
        byRoom.get(r.roomId)!.set(toDateKey(r.date), {
            status: r.status as RoomDayStatus,
            reason: r.reason,
        });
    }

    return rooms.map((room) => ({
        id: room.id,
        number: room.number,
        floor: room.floor,
        roomType: room.roomType,
        days: nights.map((date) => {
            const key = toDateKey(date);
            const hit = byRoom.get(room.id)?.get(key);
            return hit
                ? { date: key, status: hit.status, reason: hit.reason }
                : { date: key, status: 'AVAILABLE', reason: null };
        }),
    }));
}

// ─── Public: guest-facing availability (merged from availability/public-availability.service) ────

// mahi — shape returned by GET /rooms/available (public, ACTIVE hotels only)
export interface PublicAvailableRoom {
    id: string;
    number: string;
    floor: number;
    hotel: { id: string; name: string; slug: string };
    roomType: { id: string; name: string; slug: string; pax: number };
}

// mahi — public helper: 404 unless the hotel exists and is ACTIVE
async function assertHotelActiveById(hotelId: string): Promise<{ id: string; name: string; slug: string }> {
    const hotel = await prisma.hotel.findUnique({
        where: { id: hotelId },
        select: { id: true, name: true, slug: true, status: true },
    });
    if (!hotel || hotel.status !== 'ACTIVE') {
        throw new AppError(StatusCodes.NOT_FOUND, 'Hotel not found');
    }
    return { id: hotel.id, name: hotel.name, slug: hotel.slug };
}

// mahi — public: GET /rooms/available — list rooms of an ACTIVE hotel that are free for [from, to]
export async function listPublicAvailableRooms(
    hotelId: string,
    from: string,
    to: string,
): Promise<PublicAvailableRoom[]> {
    const hotel = await assertHotelActiveById(hotelId);
    const nights = generateNightDates(from, to);
    if (nights.length === 0) return [];

    const allRooms = await prisma.room.findMany({
        where: { roomType: { hotelId: hotel.id } },
        orderBy: [{ floor: 'asc' }, { number: 'asc' }],
        select: {
            id: true,
            number: true,
            floor: true,
            roomType: {
                select: { id: true, name: true, slug: true, pax: true, hotelId: true },
            },
        },
    });
    if (allRooms.length === 0) return [];

    const blocking = await prisma.roomAvailability.findMany({
        where: {
            roomId: { in: allRooms.map((r) => r.id) },
            date: { in: nights },
            status: { in: ['BOOKED', 'BLOCKED', 'MAINTENANCE'] },
        },
        select: { roomId: true },
    });
    const blockedIds = new Set(blocking.map((b) => b.roomId));

    return allRooms
        .filter((r) => !blockedIds.has(r.id))
        .map((r) => ({
            id: r.id,
            number: r.number,
            floor: r.floor,
            hotel: { id: hotel.id, name: hotel.name, slug: hotel.slug },
            roomType: r.roomType,
        }));
}
