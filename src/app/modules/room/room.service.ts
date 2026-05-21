import { prisma } from '@/lib/prisma';

import type {
    Room,
    CreateRoomInput,
    UpdateRoomInput,
    RoomListItem,
    RoomBedType,
    RoomStatus,
} from './room.interface';

function toDecimal(value: any): number {
    return Number(value) || 0;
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
        photos: room.photos ?? [],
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
            photos: data.photos ?? [],
            status: data.status ?? 'ACTIVE',
        },
    });

    return mapRoom(room);
}

export async function getRoomsForList(hotelId: string): Promise<RoomListItem[]> {
    const rooms = await prisma.room.findMany({
        orderBy: { sortOrder: 'asc' },
        select: {
            id: true,
            name: true,
            slug: true,
            pricePerNight: true,
            bedType: true,
            maxGuests: true,
            photos: true,
            status: true,
            sortOrder: true,
        },
    });

    return rooms.map((room) => ({
        id: room.id,
        name: room.name,
        slug: room.slug,
        pricePerNight: toDecimal(room.pricePerNight),
        bedType: room.bedType as RoomBedType | null,
        maxGuests: room.maxGuests,
        photos: room.photos ?? [],
        status: room.status as RoomStatus,
        sortOrder: room.sortOrder,
    }));
}

export async function getRoomById(hotelId: string, roomId: string): Promise<Room | null> {
    const room = await prisma.room.findFirst({
        where: { id: roomId, hotelId },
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
    });

    return mapRoom(room);
}

export async function toggleRoomStatus(hotelId: string, roomId: string, status: RoomStatus): Promise<Room> {
    return updateRoom(hotelId, roomId, { status });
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
