import type { Request, Response } from 'express';
import { RoomStatus, type CreateRoomInput, type UpdateRoomInput } from './room.interface';
import {
    createRoom,
    getRoomsForList,
    getRoomById,
    updateRoom,
    toggleRoomStatus,
    deleteRoom,
    uploadRoomPhoto,
    reorderRoomPhotos,
    deleteRoomPhoto,
    getRoomPhotos,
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

export const deleteRoomHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;

        await deleteRoom(hotelId, id as string);

        res.status(200).json({
            success: true,
            message: 'Room deleted successfully',
        });
    } catch (error: any) {
        logger.error('Failed to delete room', error);
        const status = error.message.includes('active bookings') ? 409 : 400;
        res.status(status).json({
            success: false,
            message: error.message,
        });
    }
};

export const uploadRoomPhotoHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;
        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: 'Photo file is required',
            });
        }

        const caption = (req.body as any).caption as string | undefined;

        const photo = await uploadRoomPhoto(
            hotelId,
            id as string,
            file.buffer,
            file.mimetype,
            file.originalname,
            caption,
        );

        res.status(201).json({
            success: true,
            message: 'Photo uploaded successfully',
            data: photo,
        });
    } catch (error: any) {
        logger.error('Failed to upload photo', error);
        const status = error.message.includes('not found') ? 404 : 400;
        res.status(status).json({
            success: false,
            message: error.message,
        });
    }
};

export const reorderRoomPhotosHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;

        const photos = await reorderRoomPhotos(hotelId, id as string, req.body);

        res.status(200).json({
            success: true,
            message: 'Photos reordered successfully',
            data: photos,
        });
    } catch (error: any) {
        logger.error('Failed to reorder photos', error);
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteRoomPhotoHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id, photoId } = req.params;

        await deleteRoomPhoto(hotelId, id as string, photoId as string);

        res.status(200).json({
            success: true,
            message: 'Photo deleted successfully',
        });
    } catch (error: any) {
        logger.error('Failed to delete photo', error);
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

export const getRoomPhotosHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = await getHotelId(req);
        const { id } = req.params;

        const photos = await getRoomPhotos(hotelId, id as string);

        res.status(200).json({
            success: true,
            data: photos,
        });
    } catch (error: any) {
        logger.error('Failed to fetch photos', error);
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
