import { prisma } from '@/lib/prisma';
import type { Room, CreateRoomInput, UpdateRoomInput } from './room-unit.interface';
import { mapRoom, assertRoom, ACTIVE_STATUSES } from '@modules/room/room.helpers';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';

export async function createRoom(roomTypeId: string, data: CreateRoomInput): Promise<Room> {
    const rt = await prisma.roomType.findUnique({ where: { id: roomTypeId } });
    if (!rt) throw new AppError(StatusCodes.NOT_FOUND, 'Room type not found');
    const dup = await prisma.room.findFirst({ where: { roomTypeId, number: data.number } });
    if (dup) throw new AppError(StatusCodes.CONFLICT, `Room number "${data.number}" already exists in this room type`);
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
        if (dup) throw new AppError(StatusCodes.CONFLICT, `Room number "${data.number}" already exists in this room type`);
    }
    return mapRoom(await prisma.room.update({ where: { id: roomId }, data }));
}

export async function deleteRoom(hotelId: string, roomId: string): Promise<void> {
    const existing = await assertRoom(hotelId, roomId, {
        reservationRooms: { where: { reservation: { reservationStatus: { in: ACTIVE_STATUSES } } }, take: 1 },
    });
    if (existing.reservationRooms?.length > 0) throw new AppError(StatusCodes.CONFLICT, 'Cannot delete room with active reservations');
    await prisma.room.delete({ where: { id: roomId } });
}
