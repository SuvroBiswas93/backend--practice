// room.service.ts — Business logic for room CRUD operations
// Currently uses an in-memory mock database. Will be migrated to Prisma/PostgreSQL.

import * as crypto from 'crypto';

import {
    type Room,
    type CreateRoomInput,
    type UpdateRoomInput,
    type RoomListItem,
    BedType,
    Status,
} from './room.interface';

import { mockRoomsDb } from './data/dummy';

// Creates a new room with generated slug, UUID, and default values
export async function createRoom(hotelId: string, data: CreateRoomInput): Promise<Room> {

    // Convert room name to URL-safe slug: "Ocean Deluxe Room" → "ocean-deluxe-room"
    const slug = data.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');

    const now = new Date().toISOString();

    const newRoom: Room = {
        id: crypto.randomUUID(),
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

        minStay: 1,             // Hardcoded default until per-room config is supported
        maxStay: 30,

        sizeSqm: data.sizeSqm ?? null,
        checkInTime: null,      // TODO: read from hotel-level defaults
        checkOutTime: null,

        bedType: data.bedType ?? BedType.KING,
        bedCount: data.bedCount ?? 1,

        amenities: data.amenities ?? [],
        photos: data.photos ?? [],

        isActive: true,
        status: Status.ACTIVE,
        sortOrder: mockRoomsDb.length,  // Append at the end of existing rooms

        createdAt: now,
        updatedAt: now,
    };

    // TODO: Replace with prisma.room.create() once DB client is wired
    mockRoomsDb.push(newRoom);
    return newRoom;
}

// Returns only active rooms, mapped to a lightweight list shape, sorted by sortOrder
export async function getRoomsForList(
    hotelId: string
): Promise<RoomListItem[]> {

    return mockRoomsDb
        .filter(
            room =>
                room.hotelId === hotelId &&
                room.isActive
        )
        .map(
            ({
                id,
                name,
                slug,
                pricePerNight,
                bedType,
                maxGuests,
                photos,
                status,
                sortOrder,
            }) => ({
                id,
                name,
                slug,
                pricePerNight,
                bedType,
                maxGuests,
                photos,
                status,
                sortOrder,
            })
        )
        .sort(
            (a, b) => a.sortOrder - b.sortOrder
        );
}

// Finds a single room by composite key (hotelId + roomId)
export async function getRoomById(
    hotelId: string,
    roomId: string
): Promise<Room | null> {

    const room = mockRoomsDb.find(
        room =>
            room.id === roomId &&
            room.hotelId === hotelId
    );

    return room ?? null;
}

// Updates a room

export async function updateRoom(
    hotelId: string,
    roomId: string,
    data: UpdateRoomInput & { status?: Status }
): Promise<Room> {

    const roomIndex = mockRoomsDb.findIndex(
        room =>
            room.id === roomId &&
            room.hotelId === hotelId
    );

    if (roomIndex === -1) {
        throw new Error(
            'Room not found or access denied'
        );
    }

    const currentRoom = mockRoomsDb[roomIndex]!;

    const updatedRoom: Room = {
        ...currentRoom,
        ...data,

        name: data.name ?? currentRoom.name,

        description:
            data.description === undefined
                ? currentRoom.description
                : (data.description ?? null),

        shortDescription:
            data.shortDescription === undefined
                ? currentRoom.shortDescription
                : (data.shortDescription ?? null),

        cleaningFee:
            data.cleaningFee === undefined
                ? currentRoom.cleaningFee
                : (data.cleaningFee ?? null),

        serviceFee:
            data.serviceFee === undefined
                ? currentRoom.serviceFee
                : (data.serviceFee ?? null),

        sizeSqm:
            data.sizeSqm === undefined
                ? currentRoom.sizeSqm
                : (data.sizeSqm ?? null),

        bedType:
            data.bedType ?? currentRoom.bedType,

        amenities:
            data.amenities ?? currentRoom.amenities,

        photos:
            data.photos ?? currentRoom.photos,

        updatedAt: new Date().toISOString(),
    };

    if (data.name) {
        updatedRoom.slug = data.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-');
    }

    mockRoomsDb[roomIndex] = updatedRoom;

    return updatedRoom;
}

// export async function toggleRoomActive(
//     hotelId: string,
//     roomId: string,
//     isActive: boolean
// ): Promise<Room> {

//     return updateRoom(
//         hotelId,
//         roomId,
//         { isActive }
//     );
// }

export async function toggleRoomStatus(
    hotelId: string,
    roomId: string,
    status: Status
): Promise<Room> {

    return updateRoom(
        hotelId,
        roomId,
        { status }
    );
}



