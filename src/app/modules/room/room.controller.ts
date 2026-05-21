
import type { Request, Response } from 'express';
import { RoomStatus, type CreateRoomInput, type UpdateRoomInput } from './room.interface';
import {
    createRoom,
    getRoomsForList,
    getRoomById,
    updateRoom,
    toggleRoomStatus,
    ensureDevHotel,
} from './room.service';
import logger from '@config/winston.config';

let devHotelId: string | null = null;

async function getHotelId(req: Request): Promise<string> {
    const fromUser = (req as any).user?.hotelId;
    if (fromUser) return fromUser;
    if (!devHotelId) {
        devHotelId = await ensureDevHotel();
    }
    return devHotelId;
}

// POST /api/v1/rooms — Creates a new room with validated body data
export const createRoomHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const room = await createRoom(hotelId, req.body as CreateRoomInput);

        res.status(201).json({
            success: true,
            message: 'Room created successfully',
            data: room,
        });
    } catch (error) {
        logger.error('Failed to create room', error);
        res.status(400).json({
            success: false,
            message: 'Failed to create room',
            error: error,
        });
    }
};

// GET /api/v1/rooms — Returns an array of active rooms for the hotel
export const getAllRoomsHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const rooms = await getRoomsForList(hotelId);

        res.status(200).json({
            success: true,
            message: 'Rooms fetched successfully',
            data: rooms,
        });
    } catch (error) {
        logger.error('Failed to fetch rooms', error);
        res.status(400).json({
            success: false,
            message: 'Failed to fetch rooms',
            error: error,
        });
    }
};

// GET /api/v1/rooms/:id — Returns a single room or 404 if not found
export const getRoomByIdHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;
        const room = await getRoomById(hotelId, id as string);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Room fetched successfully',
            data: room,
        });
    } catch (error) {
        logger.error('Failed to fetch room', error);
        res.status(400).json({
            success: false,
            message: 'Failed to fetch room',
            error: error,
        });
    }
};

// PUT /api/v1/rooms/:id — Full or partial update of a room's fields
export const updateRoomHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;

        const room = await updateRoom(hotelId, id as string, req.body as UpdateRoomInput);

        res.status(200).json({
            success: true,
            data: room,
        });
    } catch (error: any) {
        logger.error('Failed to update room', error);
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// PATCH /api/v1/rooms/:id/status — Updates the room status (ACTIVE/INACTIVE)
export const toggleRoomStatusHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);

        const { id } = req.params;
        const { status } = req.body;

        const room = await toggleRoomStatus(hotelId, id as string, status as RoomStatus);

        res.status(200).json({
            success: true,
            data: room,
        });
    } catch (error: any) {
        logger.error('Failed to toggle room status', error);
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
