import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import type { CreateRoomInput, RoomListQuery, UpdateRoomInput } from './room-unit.interface';
import { mapRoom, assertRoom, ACTIVE_STATUSES } from '../room.helpers';

const assertRoomBelongsToHotel = async (roomId: string, hotelId: string | null) => {
    if (!hotelId) {
        const room = await prisma.room.findUnique({
            where: { id: roomId },
            select: { id: true },
        });
        if (!room) throw new AppError(404, 'Room not found');
        return room;
    }

    const room = await prisma.room.findFirst({
        where: { id: roomId, roomType: { hotelId } },
        select: { id: true },
    });

    if (!room) {
        throw new AppError(404, 'Room not found');
    }

    return room;
};

const assertRoomTypeExists = async (roomTypeId: string) => {
    const roomType = await prisma.roomType.findUnique({
        where: { id: roomTypeId },
        select: { id: true },
    });

    if (!roomType) {
        throw new AppError(404, 'Room type not found');
    }

    return roomType;
};

const ensureUniqueRoomNumber = async (roomTypeId: string, number: string, excludeRoomId?: string) => {
    const existing = await prisma.room.findFirst({
        where: {
            roomTypeId,
            number,
            ...(excludeRoomId && { id: { not: excludeRoomId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, `Room number "${number}" already exists in this room type`);
    }
};

export const createRoom = async (hotelId: string, data: CreateRoomInput) => {
    await assertRoomTypeExists(data.roomTypeId);
    await ensureUniqueRoomNumber(data.roomTypeId, data.number);

    const room = await prisma.room.create({
        data: {
            roomTypeId: data.roomTypeId,
            number: data.number,
            floor: data.floor,
        },
    });

    return mapRoom(room);
};

export const getRoomsByType = async (hotelId: string | null, roomTypeId: string) => {
    await assertRoomTypeExists(roomTypeId);

    const rooms = await prisma.room.findMany({
        where: { roomTypeId },
        orderBy: [{ floor: 'asc' }, { number: 'asc' }],
    });

    return rooms.map(mapRoom);
};

export const getRooms = async (hotelId: string | null, query: RoomListQuery) => {
    const rooms = await prisma.room.findMany({
        where: {
            ...(hotelId && { roomType: { hotelId } }),
            ...(query.roomTypeId && { roomTypeId: query.roomTypeId }),
            ...(query.floor !== undefined && { floor: query.floor }),
        },
        orderBy: [{ floor: 'asc' }, { number: 'asc' }],
    });

    return rooms.map(mapRoom);
};

export const getRoomById = async (roomId: string, hotelId: string | null) => {
    await assertRoomBelongsToHotel(roomId, hotelId);

    const room = await prisma.room.findUnique({
        where: { id: roomId },
    });

    return room ? mapRoom(room) : null;
};

export const updateRoom = async (roomId: string, hotelId: string | null, data: UpdateRoomInput) => {
    await assertRoomBelongsToHotel(roomId, hotelId);

    const currentRoom = await prisma.room.findUnique({
        where: { id: roomId },
    });

    if (!currentRoom) {
        throw new AppError(404, 'Room not found');
    }

    if (data.number) {
        await ensureUniqueRoomNumber(currentRoom.roomTypeId, data.number, roomId);
    }

    const updateData: Prisma.RoomUncheckedUpdateInput = {
        ...(data.number && { number: data.number }),
        ...(data.floor !== undefined && { floor: data.floor }),
    };

    const room = await prisma.room.update({
        where: { id: roomId },
        data: updateData,
    });

    return mapRoom(room);
};

export const deleteRoom = async (roomId: string, hotelId: string | null) => {
    await assertRoomBelongsToHotel(roomId, hotelId);

    const existing = await prisma.room.findFirst({
        where: { id: roomId },
        include: {
            reservationRooms: {
                where: { reservation: { status: { in: ACTIVE_STATUSES } } },
                take: 1,
            },
        },
    });

    if (existing?.reservationRooms && existing.reservationRooms.length > 0) {
        throw new AppError(409, 'Cannot delete room with active reservations');
    }

    await prisma.room.delete({
        where: { id: roomId },
    });
};

export const roomUnitService = {
    createRoom,
    getRoomsByType,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom,
};
