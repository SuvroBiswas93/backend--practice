import { prisma } from '@db';
import { AppError } from '@utils';
import { supabase, supabaseAdmin } from '@config';
import { ROOM_IMAGES_BUCKET } from '../room.constants';
import { assertRoom } from '../room.helpers';
import path from 'node:path';
import type { RoomImage, UpdateRoomImageInput } from './image.interface';

const assertImageBelongsToRoom = async (imageId: string, roomId: string) => {
    const image = await prisma.image.findFirst({
        where: { id: imageId, roomId },
        select: { id: true },
    });

    if (!image) {
        throw new AppError(404, 'Image not found');
    }

    return image;
};

export const uploadRoomImage = async (hotelId: string | null, roomId: string, fileBuffer: Buffer, mimeType: string, originalName: string): Promise<RoomImage> => {
    await assertRoom(hotelId, roomId);

    const ext = path.extname(originalName);
    const storagePath = `rooms/${roomId}/${crypto.randomUUID()}${ext}`;
    const client = supabaseAdmin ?? supabase;

    const { error } = await client.storage.from(ROOM_IMAGES_BUCKET).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: false });

    if (error) {
        throw new AppError(500, `Supabase upload failed: ${error.message}`);
    }

    const { data: urlData } = supabase.storage.from(ROOM_IMAGES_BUCKET).getPublicUrl(storagePath);

    const image = await prisma.image.create({
        data: { roomId, url: urlData.publicUrl },
    });

    return { id: image.id, url: image.url, roomId: image.roomId! };
};

export const getRoomImages = async (hotelId: string | null, roomId: string): Promise<RoomImage[]> => {
    await assertRoom(hotelId, roomId);

    const images = await prisma.image.findMany({
        where: { roomId },
    });

    return images.map((img) => ({ id: img.id, url: img.url, roomId: img.roomId! }));
};

export const deleteRoomImage = async (hotelId: string | null, roomId: string, imageId: string): Promise<void> => {
    await assertRoom(hotelId, roomId);
    await assertImageBelongsToRoom(imageId, roomId);

    await prisma.image.delete({
        where: { id: imageId },
    });
};

export const getAllHotelImages = async (hotelId: string | null): Promise<RoomImage[]> => {
    const images = await prisma.image.findMany({
        where: {
            ...(hotelId && {
                room: {
                    roomType: { hotelId },
                },
            }),
        },
        include: {
            room: {
                select: {
                    id: true,
                    number: true,
                    floor: true,
                    roomType: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                        },
                    },
                },
            },
        },
        orderBy: { id: 'desc' },
    });

    return images.map((img) => ({
        id: img.id,
        url: img.url,
        roomId: img.roomId!,
    }));
};

export const updateRoomImage = async (
    hotelId: string | null,
    roomId: string,
    imageId: string,
    data: UpdateRoomImageInput,
    file?: { buffer: Buffer; mimetype: string; originalname: string },
): Promise<RoomImage> => {
    await assertRoom(hotelId, roomId);
    await assertImageBelongsToRoom(imageId, roomId);

    const updateData: Record<string, any> = {};
    if (data.roomId) {
        await assertRoom(hotelId, data.roomId);
        updateData.roomId = data.roomId;
    }

    if (file) {
        const ext = path.extname(file.originalname);
        const targetRoomId = data.roomId || roomId;
        const storagePath = `rooms/${targetRoomId}/${crypto.randomUUID()}${ext}`;
        const client = supabaseAdmin ?? supabase;

        const { error } = await client.storage.from(ROOM_IMAGES_BUCKET).upload(storagePath, file.buffer, { contentType: file.mimetype, upsert: false });

        if (error) {
            throw new AppError(500, `Supabase upload failed: ${error.message}`);
        }

        const { data: urlData } = supabase.storage.from(ROOM_IMAGES_BUCKET).getPublicUrl(storagePath);
        updateData.url = urlData.publicUrl;
    }

    const image = await prisma.image.update({
        where: { id: imageId },
        data: updateData,
    });

    return { id: image.id, url: image.url, roomId: image.roomId! };
};

export const imageService = {
    uploadRoomImage,
    getRoomImages,
    deleteRoomImage,
    getAllHotelImages,
    updateRoomImage,
};
