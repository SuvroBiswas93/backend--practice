import { prisma } from '@db';
import type { CreateRoomAvailabilityInput, RoomAvailabilityListQuery, UpdateRoomAvailabilityInput } from './availability.interface';
import { AppError } from '@utils';

const roomInclude = {
    room: {
        select: {
            id: true,
            number: true,
            floor: true,
            roomType: { select: { id: true, name: true, slug: true } },
        },
    },
};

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

const assertAvailabilityBelongsToHotel = async (availabilityId: string, hotelId: string | null) => {
    const availability = await prisma.roomAvailability.findUnique({
        where: { id: availabilityId },
        include: { room: { select: { roomType: { select: { hotelId: true } } } } },
    });

    if (!availability) {
        throw new AppError(404, 'Room availability not found');
    }

    if (hotelId && availability.room.roomType.hotelId !== hotelId) {
        throw new AppError(404, 'Room availability not found');
    }

    return availability;
};

export const createRoomAvailability = async (hotelId: string, data: CreateRoomAvailabilityInput) => {
    await assertRoomBelongsToHotel(data.roomId, hotelId);

    return prisma.roomAvailability.create({
        data: {
            roomId: data.roomId,
            date: data.date,
            status: data.status,
            priceOverride: data.priceOverride ?? undefined,
            reason: data.reason ?? undefined,
        },
        include: roomInclude,
    });
};

export const getRoomAvailabilities = async (hotelId: string | null, query: RoomAvailabilityListQuery) => {
    return prisma.roomAvailability.findMany({
        where: {
            ...(hotelId && { room: { roomType: { hotelId } } }),
            ...(query.roomId && { roomId: query.roomId }),
            ...(query.status && { status: query.status }),
        },
        include: roomInclude,
        orderBy: { date: 'asc' },
    });
};

export const getRoomAvailabilityById = async (availabilityId: string, hotelId: string | null) => {
    const availability = await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

    return {
        ...availability,
        room: availability.room,
    };
};

export const updateRoomAvailability = async (availabilityId: string, hotelId: string, data: UpdateRoomAvailabilityInput) => {
    await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

    if (data.roomId) {
        await assertRoomBelongsToHotel(data.roomId, hotelId);
    }

    return prisma.roomAvailability.update({
        where: { id: availabilityId },
        data: {
            ...(data.roomId && { roomId: data.roomId }),
            ...(data.date && { date: data.date }),
            ...(data.status && { status: data.status }),
            ...(data.priceOverride !== undefined && { priceOverride: data.priceOverride }),
            ...(data.reason !== undefined && { reason: data.reason }),
        },
        include: roomInclude,
    });
};

export const deleteRoomAvailability = async (availabilityId: string, hotelId: string | null) => {
    await assertAvailabilityBelongsToHotel(availabilityId, hotelId);

    return prisma.roomAvailability.delete({
        where: { id: availabilityId },
    });
};

export const roomAvailabilityService = {
    createRoomAvailability,
    getRoomAvailabilities,
    getRoomAvailabilityById,
    updateRoomAvailability,
    deleteRoomAvailability,
};
