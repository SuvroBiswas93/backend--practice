import type { Request, Response } from 'express';
import type { CreateRoomTypeInput, CreateRoomInput } from './room.interface';
import * as s from './room.service';
import logger from '@config/winston.config';

let devHotelId: string | null = null;

async function getHotelId(req: Request): Promise<string> {
    const fromUser = (req as any).user?.hotelId;
    if (fromUser) return fromUser;
    if (!devHotelId) devHotelId = await s.ensureDevHotel();
    return devHotelId;
}

function respond(res: Response, status: number, data?: any, message?: string) {
    const body: Record<string, any> = { success: status < 400 };
    if (message) body.message = message;
    if (data !== undefined) body.data = data;
    res.status(status).json(body);
}

function wrap(fn: (req: Request, res: Response) => Promise<void>) {
    return async (req: Request, res: Response) => {
        try { await fn(req, res); }
        catch (error: any) {
            logger.error(error);
            const status = error.message.includes('active reservations') ? 409
                : error.message.includes('not found') ? 404 : 400;
            respond(res, status, undefined, error.message);
        }
    };
}

// ─── RoomType Handlers ──────────────────────────────────────────────────────
export const createRoomTypeHandler = wrap(async (req, res) => {
    const roomType = await s.createRoomType(await getHotelId(req), req.body as CreateRoomTypeInput);
    respond(res, 201, roomType, 'Room type created successfully');
});

export const getRoomTypesHandler = wrap(async (req, res) => {
    const roomTypes = await s.getRoomTypes(await getHotelId(req));
    respond(res, 200, roomTypes, 'Room types fetched successfully');
});

export const getRoomTypeByIdHandler = wrap(async (req, res) => {
    const roomType = await s.getRoomTypeById(await getHotelId(req), req.params.id);
    if (!roomType) return respond(res, 404, undefined, 'Room type not found');
    respond(res, 200, roomType, 'Room type fetched successfully');
});

export const updateRoomTypeHandler = wrap(async (req, res) => {
    const roomType = await s.updateRoomType(await getHotelId(req), req.params.id, req.body);
    respond(res, 200, roomType);
});

export const deleteRoomTypeHandler = wrap(async (req, res) => {
    await s.deleteRoomType(await getHotelId(req), req.params.id);
    respond(res, 200, undefined, 'Room type deleted successfully');
});

// ─── Amenity Handlers ───────────────────────────────────────────────────────
export const listAmenitiesHandler = wrap(async (_req, res) => {
    const amenities = await s.listAmenities();
    respond(res, 200, amenities, 'Amenities fetched successfully');
});

// ─── RoomType Amenity Handlers ─────────────────────────────────────────────
export const addAmenityToRoomTypeHandler = wrap(async (req, res) => {
    const result = await s.addAmenityToRoomType(await getHotelId(req), req.params.id, req.params.amenityId);
    respond(res, 201, result, 'Amenity added to room type');
});

export const removeAmenityFromRoomTypeHandler = wrap(async (req, res) => {
    await s.removeAmenityFromRoomType(await getHotelId(req), req.params.id, req.params.amenityId);
    respond(res, 200, undefined, 'Amenity removed from room type');
});

// ─── Room Handlers ─────────────────────────────────────────────────────────
export const createRoomHandler = wrap(async (req, res) => {
    const room = await s.createRoom(req.params.id, req.body as CreateRoomInput);
    respond(res, 201, room, 'Room created successfully');
});

export const getRoomsByTypeHandler = wrap(async (req, res) => {
    const rooms = await s.getRoomsByType(req.params.id);
    respond(res, 200, rooms, 'Rooms fetched successfully');
});

export const getRoomByIdHandler = wrap(async (req, res) => {
    const room = await s.getRoomById(await getHotelId(req), req.params.id);
    if (!room) return respond(res, 404, undefined, 'Room not found');
    respond(res, 200, room, 'Room fetched successfully');
});

export const updateRoomHandler = wrap(async (req, res) => {
    const room = await s.updateRoom(await getHotelId(req), req.params.id, req.body);
    respond(res, 200, room);
});

export const deleteRoomHandler = wrap(async (req, res) => {
    await s.deleteRoom(await getHotelId(req), req.params.id);
    respond(res, 200, undefined, 'Room deleted successfully');
});

// ─── Image Handlers ────────────────────────────────────────────────────────
export const uploadRoomImageHandler = wrap(async (req, res) => {
    if (!req.file) return respond(res, 400, undefined, 'Image file is required');
    const image = await s.uploadRoomImage(await getHotelId(req), req.params.id, req.file.buffer, req.file.mimetype, req.file.originalname);
    respond(res, 201, image, 'Image uploaded successfully');
});

export const getRoomImagesHandler = wrap(async (req, res) => {
    const images = await s.getRoomImages(await getHotelId(req), req.params.id);
    respond(res, 200, images);
});

export const deleteRoomImageHandler = wrap(async (req, res) => {
    await s.deleteRoomImage(await getHotelId(req), req.params.id, req.params.imageId);
    respond(res, 200, undefined, 'Image deleted successfully');
});
