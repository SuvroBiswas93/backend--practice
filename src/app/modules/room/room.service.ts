import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { supabase } from '@config/supabase.config';
import type {
    Room,
    RoomPhoto,
    CreateRoomInput,
    UpdateRoomInput,
    RoomListItem,
    RoomBedType,
    RoomStatus,
    PhotoReorderInput,
} from './room.interface';
import { ROOM_PHOTOS_BUCKET } from './room.constants';

function toDecimal(value: any): number {
    return Number(value) || 0;
}

function mapPhoto(p: any): RoomPhoto {
    return {
        id: p.id,
        roomId: p.roomId,
        url: p.url,
        storagePath: p.storagePath ?? null,
        thumbnailUrl: p.thumbnailUrl ?? null,
        caption: p.caption ?? null,
        sortOrder: p.sortOrder,
        createdAt: p.createdAt,
    };
}

function mapRoom(room: any): Room {
    return {
        id: room.id,
        hotelId: room.hotelId,
        slug: room.slug,
        name: room.name,
        description: room.description,
        shortDescription: room.shortDescription,
        pricePerNight: toDecimal(room.pricePerNight),
        cleaningFee: room.cleaningFee ? toDecimal(room.cleaningFee) : null,
        serviceFee: room.serviceFee ? toDecimal(room.serviceFee) : null,
        maxGuests: room.maxGuests,
        maxAdults: room.maxAdults,
        maxChildren: room.maxChildren,
        minStay: room.minStay,
        maxStay: room.maxStay,
        sizeSqm: room.sizeSqm,
        checkInTime: room.checkInTime,
        checkOutTime: room.checkOutTime,
        bedType: room.bedType as RoomBedType | null,
        bedCount: room.bedCount,
        amenities: room.amenities ?? [],
        photos: (room.photos ?? []).map(mapPhoto),
        isActive: room.isActive,
        status: room.status as RoomStatus,
        sortOrder: room.sortOrder,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt,
    };
}

function toSlug(name: string): string {
    return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
}

const roomInclude = {
    photos: { orderBy: { sortOrder: 'asc' as const } },
};

export async function createRoom(hotelId: string, data: CreateRoomInput): Promise<Room> {
    const slug = toSlug(data.name);

    const room = await prisma.room.create({
        data: {
            hotelId,
            slug,
            name: data.name,
            description: data.description ?? null,
            shortDescription: data.shortDescription ?? null,
            pricePerNight: data.pricePerNight,
            cleaningFee: data.cleaningFee ?? null,
            serviceFee: data.serviceFee ?? null,
            maxGuests: data.maxGuests,
            maxAdults: data.maxAdults,
            maxChildren: data.maxChildren,
            minStay: data.minStay ?? 1,
            maxStay: data.maxStay ?? 30,
            sizeSqm: data.sizeSqm ?? null,
            checkInTime: data.checkInTime ?? null,
            checkOutTime: data.checkOutTime ?? null,
            bedType: data.bedType ?? null,
            bedCount: data.bedCount ?? 1,
            amenities: data.amenities ?? [],
            status: data.status ?? 'ACTIVE',
        },
        include: roomInclude,
    });

    return mapRoom(room);
}

export async function getRoomsForList(hotelId: string): Promise<RoomListItem[]> {
    const rooms = await prisma.room.findMany({
        orderBy: { sortOrder: 'asc' },
        include: {
            photos: { orderBy: { sortOrder: 'asc' } },
        },
    });

    return rooms.map((room) => ({
        id: room.id,
        name: room.name,
        slug: room.slug,
        pricePerNight: toDecimal(room.pricePerNight),
        bedType: room.bedType as RoomBedType | null,
        maxGuests: room.maxGuests,
        photos: (room.photos ?? []).map(mapPhoto),
        status: room.status as RoomStatus,
        sortOrder: room.sortOrder,
    }));
}

export async function getRoomById(hotelId: string, roomId: string): Promise<Room | null> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
        include: roomInclude,
    });

    return room ? mapRoom(room) : null;
}

export async function updateRoom(hotelId: string, roomId: string, data: UpdateRoomInput): Promise<Room> {
    const existing = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
    });

    if (!existing) {
        throw new Error('Room not found or access denied');
    }

    const updateData: Record<string, any> = { ...data };
    if (data.name) {
        updateData.slug = toSlug(data.name);
    }

    const room = await prisma.room.update({
        where: { id: roomId },
        data: updateData,
        include: roomInclude,
    });

    return mapRoom(room);
}

export async function toggleRoomStatus(hotelId: string, roomId: string, status: RoomStatus): Promise<Room> {
    return updateRoom(hotelId, roomId, { status });
}

export async function deleteRoom(hotelId: string, roomId: string): Promise<void> {
    const existing = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
        include: {
            bookings: {
                where: {
                    status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
                },
                take: 1,
            },
        },
    });

    if (!existing) {
        throw new Error('Room not found or access denied');
    }

    if (existing.bookings.length > 0) {
        throw new Error('Cannot delete room with active bookings. Cancel or complete bookings first.');
    }

    const roomPhotos = await prisma.roomPhoto.findMany({
        where: { roomId },
        select: { storagePath: true },
    });

    const pathsToRemove = roomPhotos
        .map((p) => p.storagePath)
        .filter((p): p is string => p !== null);

    if (pathsToRemove.length > 0) {
        await supabase.storage.from(ROOM_PHOTOS_BUCKET).remove(pathsToRemove);
    }

    await prisma.room.delete({ where: { id: roomId } });
}

export async function uploadRoomPhoto(
    hotelId: string,
    roomId: string,
    fileBuffer: Buffer,
    mimeType: string,
    originalName: string,
    caption?: string,
): Promise<RoomPhoto> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
    });

    if (!room) {
        throw new Error('Room not found or access denied');
    }

    const ext = path.extname(originalName);
    const storagePath = `rooms/${roomId}/${crypto.randomUUID()}${ext}`;

    const { error } = await supabase.storage
        .from(ROOM_PHOTOS_BUCKET)
        .upload(storagePath, fileBuffer, { contentType: mimeType, upsert: false });

    if (error) {
        throw new Error(`Supabase upload failed: ${error.message}`);
    }

    const { data: urlData } = supabase.storage
        .from(ROOM_PHOTOS_BUCKET)
        .getPublicUrl(storagePath);

    const maxSort = await prisma.roomPhoto.aggregate({
        where: { roomId },
        _max: { sortOrder: true },
    });

    const nextSortOrder = (maxSort._max.sortOrder ?? -1) + 1;

    const photo = await prisma.roomPhoto.create({
        data: {
            roomId,
            url: urlData.publicUrl,
            storagePath,
            thumbnailUrl: null,
            caption: caption ?? null,
            sortOrder: nextSortOrder,
        },
    });

    return mapPhoto(photo);
}

export async function reorderRoomPhotos(
    hotelId: string,
    roomId: string,
    data: PhotoReorderInput,
): Promise<RoomPhoto[]> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
    });

    if (!room) {
        throw new Error('Room not found or access denied');
    }

    await Promise.all(
        data.photos.map((p) =>
            prisma.roomPhoto.update({
                where: { id: p.id },
                data: { sortOrder: p.sortOrder },
            }),
        ),
    );

    const photos = await prisma.roomPhoto.findMany({
        where: { roomId },
        orderBy: { sortOrder: 'asc' },
    });

    return photos.map(mapPhoto);
}

export async function deleteRoomPhoto(
    hotelId: string,
    roomId: string,
    photoId: string,
): Promise<void> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
    });

    if (!room) {
        throw new Error('Room not found or access denied');
    }

    const photo = await prisma.roomPhoto.findFirst({
        where: { id: photoId, roomId },
    });

    if (!photo) {
        throw new Error('Photo not found');
    }

    if (photo.storagePath) {
        await supabase.storage
            .from(ROOM_PHOTOS_BUCKET)
            .remove([photo.storagePath]);
    }

    await prisma.roomPhoto.delete({ where: { id: photoId } });
}

export async function getRoomPhotos(hotelId: string, roomId: string): Promise<RoomPhoto[]> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
    });

    if (!room) {
        throw new Error('Room not found or access denied');
    }

    const photos = await prisma.roomPhoto.findMany({
        where: { roomId },
        orderBy: { sortOrder: 'asc' },
    });

    return photos.map(mapPhoto);
}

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
            create: {
                email: DEV_OWNER_EMAIL,
                role: 'OWNER',
                status: 'ACTIVE',
                emailVerified: true,
            },
        });

        hotel = await prisma.hotel.upsert({
            where: { slug: DEV_HOTEL_SLUG },
            update: { ownerId: owner.id },
            create: {
                slug: DEV_HOTEL_SLUG,
                name: 'Dev Hotel',
                ownerId: owner.id,
            },
        });
    }

    devHotelId = hotel.id;
    return hotel.id;
}
