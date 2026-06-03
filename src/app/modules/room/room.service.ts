import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { supabase } from '@config/supabase.config';
import type {
    RoomType, CreateRoomTypeInput, UpdateRoomTypeInput,
    RoomTypeListItem, Room, CreateRoomInput, UpdateRoomInput,
    RoomImage, RoomTypeAmenityJoined,
} from './room.interface';
import { ROOM_IMAGES_BUCKET } from './room.constants';

const toSlug = (name: string) => name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

function mapAmenity(a: any): RoomTypeAmenityJoined | null {
    return a.amenity ? {
        id: a.id, roomTypeId: a.roomTypeId, amenityId: a.amenityId,
        amenity: { id: a.amenity.id, name: a.amenity.name, slug: a.amenity.slug, icon: a.amenity.icon ?? null, category: a.amenity.category },
    } : null;
}

function mapRoomType(rt: any): RoomType {
    return {
        ...rt,
        rooms: rt.rooms?.map(mapRoom),
        amenities: rt.amenities?.map(mapAmenity).filter(Boolean) as RoomTypeAmenityJoined[] | undefined ?? [],
        _count: rt._count ?? undefined,
    };
}

function mapRoom(r: any): Room {
    return { id: r.id, roomTypeId: r.roomTypeId, number: r.number, floor: r.floor, createdAt: r.createdAt, updatedAt: r.updatedAt };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED'];

async function assertRoomType(hotelId: string, id: string, include?: any) {
    const rt = await prisma.roomType.findFirst({ where: { id, hotelId }, include });
    if (!rt) throw new Error('Room type not found or access denied');
    return rt;
}

async function assertRoom(hotelId: string, id: string, include?: any) {
    const r = await prisma.room.findFirst({ where: { id, roomType: { hotelId } }, include });
    if (!r) throw new Error('Room not found or access denied');
    return r;
}

// ─── RoomType CRUD ────────────────────────────────────────────────────────────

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
        id: rt.id, name: rt.name, slug: rt.slug,
        sizeSqf: rt.sizeSqf ?? null, pax: rt.pax,
        roomCount: rt._count.rooms, amenityCount: rt._count.amenities,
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
    if (existing.rooms?.some((r: any) => r.reservationRooms.length > 0)) throw new Error('Cannot delete room type with active reservations');
    await prisma.roomType.delete({ where: { id: roomTypeId } });
}

// ─── Amenity Listing ─────────────────────────────────────────────────────────

export async function listAmenities() {
    return prisma.amenity.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] });
}

// ─── RoomType Amenity Management ──────────────────────────────────────────────

export async function addAmenityToRoomType(hotelId: string, roomTypeId: string, amenityId: string): Promise<RoomTypeAmenityJoined> {
    await assertRoomType(hotelId, roomTypeId);
    const amenity = await prisma.amenity.findUnique({ where: { id: amenityId } });
    if (!amenity) throw new Error('Amenity not found');
    return mapAmenity(await prisma.roomTypeAmenity.create({ data: { roomTypeId, amenityId }, include: { amenity: true } }))!;
}

export async function removeAmenityFromRoomType(hotelId: string, roomTypeId: string, amenityId: string): Promise<void> {
    await assertRoomType(hotelId, roomTypeId);
    const link = await prisma.roomTypeAmenity.findUnique({ where: { roomTypeId_amenityId: { roomTypeId, amenityId } } });
    if (!link) throw new Error('Amenity link not found');
    await prisma.roomTypeAmenity.delete({ where: { id: link.id } });
}

// ─── Room CRUD ────────────────────────────────────────────────────────────────

export async function createRoom(roomTypeId: string, data: CreateRoomInput): Promise<Room> {
    const rt = await prisma.roomType.findUnique({ where: { id: roomTypeId } });
    if (!rt) throw new Error('Room type not found');
    const dup = await prisma.room.findFirst({ where: { roomTypeId, number: data.number } });
    if (dup) throw new Error(`Room number "${data.number}" already exists in this room type`);
    return mapRoom(await prisma.room.create({ data: { roomTypeId, number: data.number, floor: data.floor } }));
}

export async function getRoomsByType(roomTypeId: string): Promise<Room[]> {
    const rooms = await prisma.room.findMany({ where: { roomTypeId }, orderBy: [{ floor: 'asc' }, { number: 'asc' }] });
    return rooms.map(mapRoom);
}

export async function getRoomById(hotelId: string, roomId: string): Promise<Room | null> {
    const room = await prisma.room.findFirst({ where: { id: roomId, roomType: { hotelId } } });
    return room ? mapRoom(room) : null;
}

export async function updateRoom(hotelId: string, roomId: string, data: UpdateRoomInput): Promise<Room> {
    const existing = await assertRoom(hotelId, roomId);
    if (data.number) {
        const dup = await prisma.room.findFirst({ where: { roomTypeId: existing.roomTypeId, number: data.number, id: { not: roomId } } });
        if (dup) throw new Error(`Room number "${data.number}" already exists in this room type`);
    }
    return mapRoom(await prisma.room.update({ where: { id: roomId }, data }));
}

export async function deleteRoom(hotelId: string, roomId: string): Promise<void> {
    const existing = await assertRoom(hotelId, roomId, {
        reservationRooms: { where: { reservation: { reservationStatus: { in: ACTIVE_STATUSES } } }, take: 1 },
    });
    if (existing.reservationRooms?.length > 0) throw new Error('Cannot delete room with active reservations');
    await prisma.room.delete({ where: { id: roomId } });
}

// ─── Room Images ──────────────────────────────────────────────────────────────

export async function uploadRoomImage(hotelId: string, roomId: string, fileBuffer: Buffer, mimeType: string, originalName: string): Promise<RoomImage> {
    await assertRoom(hotelId, roomId);
    const ext = path.extname(originalName);
    const storagePath = `rooms/${roomId}/${crypto.randomUUID()}${ext}`;
    const { error } = await supabase.storage.from(ROOM_IMAGES_BUCKET).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: false });
    if (error) throw new Error(`Supabase upload failed: ${error.message}`);
    const { data: urlData } = supabase.storage.from(ROOM_IMAGES_BUCKET).getPublicUrl(storagePath);
    const image = await prisma.image.create({ data: { roomId, url: urlData.publicUrl } });
    return { id: image.id, url: image.url, roomId: image.roomId! };
}

export async function getRoomImages(hotelId: string, roomId: string): Promise<RoomImage[]> {
    await assertRoom(hotelId, roomId);
    return (await prisma.image.findMany({ where: { roomId } })).map((img) => ({ id: img.id, url: img.url, roomId: img.roomId! }));
}

export async function deleteRoomImage(hotelId: string, roomId: string, imageId: string): Promise<void> {
    await assertRoom(hotelId, roomId);
    const image = await prisma.image.findFirst({ where: { id: imageId, roomId } });
    if (!image) throw new Error('Image not found');
    await prisma.image.delete({ where: { id: imageId } });
}

// ─── Dev Hotel Seeding ────────────────────────────────────────────────────────

let devHotelId: string | null = null;
const DEV_HOTEL_SLUG = 'dev-hotel';
const DEV_OWNER_EMAIL = 'dev@hotel.com';

export async function ensureDevHotel(): Promise<string> {
    if (devHotelId) return devHotelId;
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
    devHotelId = hotel.id;
    return hotel.id;
}
