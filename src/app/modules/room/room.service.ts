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


 //Create Room
 
export async function createRoom(hotelId: string,  data: CreateRoomInput): Promise<Room> {

    const slug = data.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');
        
        /** 
         *Converts room name into URL-safe text. ex : "Ocean Deluxe Room" >>"ocean-deluxe-room"
         */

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

        minStay: 1,

        maxStay: 30,

        sizeSqm: data.sizeSqm ?? null,

        checkInTime: null,

        checkOutTime: null,

        bedType: data.bedType ?? BedType.KING,

        amenities: data.amenities ?? [],

        photos: data.photos ?? [],

        isActive: true,

        status: Status.ACTIVE,

        sortOrder: mockRoomsDb.length,

        createdAt: now,

        updatedAt: now,
    };

    // mockRoomsDb.push(newRoom);
    return newRoom;
}

/**
 * Get All Active Rooms For List
 */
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

/**
 * Get Single Room By ID
 */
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

/**
 * Update Room
 */
export async function updateRoom(
    hotelId: string,
    roomId: string,
    data: UpdateRoomInput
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

    /**
     * Update slug if room name changed
     */
    if (data.name) {
        updatedRoom.slug = data.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-');
    }

    mockRoomsDb[roomIndex] = updatedRoom;

    return updatedRoom;
}

/**
 * Toggle Active Status
 */
export async function toggleRoomActive(
    hotelId: string,
    roomId: string,
    isActive: boolean
): Promise<Room> {

    return updateRoom(
        hotelId,
        roomId,
        { isActive }
    );
}

/**
 * Optional grouped export
 */
export const roomService = {
    createRoom,
    getRoomsForList,
    getRoomById,
    updateRoom,
    toggleRoomActive,
};