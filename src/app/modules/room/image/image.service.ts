import path from 'node:path';
import { prisma } from '@/lib/prisma';
import { supabase, supabaseAdmin } from '@config/supabase.config';
import type { RoomImage } from './image.interface';
import { ROOM_IMAGES_BUCKET } from '@modules/room/room.constants';
import { assertRoom } from '@modules/room/room.helpers';
import { AppError } from '@/app/utils';
import { StatusCodes } from 'http-status-codes';

export async function uploadRoomImage(hotelId: string, roomId: string, fileBuffer: Buffer, mimeType: string, originalName: string): Promise<RoomImage> {
    await assertRoom(hotelId, roomId);
    const ext = path.extname(originalName);
    const storagePath = `rooms/${roomId}/${crypto.randomUUID()}${ext}`;
    const client = supabaseAdmin ?? supabase;
    const { error } = await client.storage.from(ROOM_IMAGES_BUCKET).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: false });
    if (error) throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, `Supabase upload failed: ${error.message}`);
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
    if (!image) throw new AppError(StatusCodes.NOT_FOUND, 'Image not found');
    await prisma.image.delete({ where: { id: imageId } });
}
