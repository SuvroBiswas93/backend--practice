import { prisma } from '@db';
import { AppError, generateSlug } from '@utils';
import type { Prisma } from '../../../../generated/prisma/client';
import type { CreateRoomTypeInput, RoomTypeListQuery, UpdateRoomTypeInput, RoomTypeListItem } from './room-type.interface';
import { mapRoomType, ACTIVE_STATUSES } from '../room.helpers';

const createSlugBase = (name: string): string => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const createUniqueSlug = async (name: string, hotelId: string | null, excludeRoomTypeId?: string): Promise<string> => {
    const baseSlug = createSlugBase(name);
    let slug = baseSlug;
    let suffix = 1;

    while (
        await prisma.roomType.findFirst({
            where: {
                ...(hotelId && { hotelId }),
                slug,
                ...(excludeRoomTypeId && { id: { not: excludeRoomTypeId } }),
            },
            select: { id: true },
        })
    ) {
        suffix += 1;
        slug = `${baseSlug}-${suffix}`;
    }

    return slug;
};

const ensureUniqueName = async (hotelId: string | null, name: string, excludeId?: string) => {
    const slug = createSlugBase(name);
    const existing = await prisma.roomType.findFirst({
        where: {
            ...(hotelId && { hotelId }),
            slug,
            ...(excludeId && { id: { not: excludeId } }),
        },
        select: { id: true },
    });

    if (existing) {
        throw new AppError(409, 'Room type with this name already exists' + (hotelId ? ' for this hotel' : ''));
    }
};

const assertRoomTypeBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const exists = await prisma.roomType.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!exists) throw new AppError(404, 'Room type not found');
        return exists;
    }

    const roomType = await prisma.roomType.findFirst({
        where: { id, hotelId },
        select: { id: true },
    });

    if (!roomType) {
        throw new AppError(404, 'Room type not found');
    }

    return roomType;
};

export const createRoomType = async (hotelId: string, data: CreateRoomTypeInput) => {
    await ensureUniqueName(hotelId, data.name);

    const slug = await createUniqueSlug(data.name, hotelId);

    const roomType = await prisma.roomType.create({
        data: {
            hotelId,
            name: data.name,
            slug,
            sizeSqf: data.sizeSqf ?? null,
            pax: data.pax,
        },
        include: {
            amenities: { include: { amenity: true } },
            _count: { select: { rooms: true, amenities: true } },
        },
    });

    return mapRoomType(roomType);
};

export const getRoomTypes = async (hotelId: string | null, query: RoomTypeListQuery): Promise<RoomTypeListItem[]> => {
    const roomTypes = await prisma.roomType.findMany({
        where: {
            ...(hotelId && { hotelId }),
            ...(query.search && { name: { contains: query.search, mode: 'insensitive' } }),
        },
        orderBy: { name: 'asc' },
        include: {
            _count: { select: { rooms: true, amenities: true } },
            rooms: { include: { images: { take: 1, orderBy: { url: 'asc' } } }, take: 1 },
        },
    });

    return roomTypes.map((rt) => ({
        id: rt.id,
        name: rt.name,
        slug: rt.slug,
        sizeSqf: rt.sizeSqf ?? null,
        pax: rt.pax,
        roomCount: rt._count.rooms,
        amenityCount: rt._count.amenities,
        thumbnailUrl: rt.rooms?.[0]?.images?.[0]?.url ?? null,
    }));
};

export const getRoomTypeById = async (roomTypeId: string, hotelId: string | null) => {
    const roomType = await prisma.roomType.findFirst({
        where: { id: roomTypeId, ...(hotelId && { hotelId }) },
        include: {
            amenities: { include: { amenity: true } },
            rooms: { include: { images: true }, orderBy: { floor: 'asc' } },
            _count: { select: { rooms: true, amenities: true } },
        },
    });

    return roomType ? mapRoomType(roomType) : null;
};

export const updateRoomType = async (roomTypeId: string, hotelId: string | null, data: UpdateRoomTypeInput) => {
    await assertRoomTypeBelongsToHotel(roomTypeId, hotelId);

    const currentRoomType = await prisma.roomType.findUnique({
        where: { id: roomTypeId },
    });

    if (!currentRoomType) {
        throw new AppError(404, 'Room type not found');
    }

    const nextSlug = data.name ? await createUniqueSlug(data.name, hotelId, roomTypeId) : currentRoomType.slug;

    if (data.name) {
        await ensureUniqueName(hotelId, data.name, roomTypeId);
    }

    const updateData: Prisma.RoomTypeUncheckedUpdateInput = {
        ...(data.name && { name: data.name, slug: nextSlug }),
        ...(data.sizeSqf !== undefined && { sizeSqf: data.sizeSqf }),
        ...(data.pax !== undefined && { pax: data.pax }),
    };

    const roomType = await prisma.roomType.update({
        where: { id: roomTypeId },
        data: updateData,
        include: {
            amenities: { include: { amenity: true } },
            _count: { select: { rooms: true, amenities: true } },
        },
    });

    return mapRoomType(roomType);
};

export const deleteRoomType = async (roomTypeId: string, hotelId: string | null) => {
    await assertRoomTypeBelongsToHotel(roomTypeId, hotelId);

    const existing = await prisma.roomType.findFirst({
        where: {
            id: roomTypeId,
            ...(hotelId && { hotelId }),
        },
        include: {
            rooms: {
                include: {
                    reservationRooms: {
                        where: { reservation: { status: { in: ACTIVE_STATUSES } } },
                        take: 1,
                    },
                },
            },
        },
    });

    if (existing?.rooms?.some((r: any) => r.reservationRooms && r.reservationRooms.length > 0)) {
        throw new AppError(409, 'Cannot delete room type with active reservations');
    }

    await prisma.roomType.delete({
        where: { id: roomTypeId },
    });
};

export const roomTypeService = {
    createRoomType,
    getRoomTypes,
    getRoomTypeById,
    updateRoomType,
    deleteRoomType,
};
