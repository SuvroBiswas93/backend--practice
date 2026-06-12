import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { RoomUnitListQueryParams } from './room-unit.validation';
import { roomUnitService } from './room-unit.service';
import type { CreateRoomUnitBody, UpdateRoomUnitBody } from './room-unit.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createRoom = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const room = await roomUnitService.createRoom(hotelId, req.body as CreateRoomUnitBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Room created successfully',
        data: room,
    });
});

export const getRoomsByType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const rooms = await roomUnitService.getRoomsByType(hotelId, req.params.id as string);

    return successResponse(res, {
        message: 'Rooms fetched successfully',
        data: rooms,
    });
});

export const getRooms = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const rooms = await roomUnitService.getRooms(hotelId, req.query as RoomUnitListQueryParams);

    return successResponse(res, {
        message: 'Rooms fetched successfully',
        data: rooms,
    });
});

export const getRoomById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const room = await roomUnitService.getRoomById(req.params.id as string, hotelId);

    if (!room) {
        throw new AppError(404, 'Room not found');
    }

    return successResponse(res, {
        message: 'Room fetched successfully',
        data: room,
    });
});

export const updateRoom = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const room = await roomUnitService.updateRoom(req.params.id as string, hotelId, req.body as UpdateRoomUnitBody);

    return successResponse(res, {
        message: 'Room updated successfully',
        data: room,
    });
});

export const deleteRoom = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await roomUnitService.deleteRoom(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room deleted successfully',
    });
});
