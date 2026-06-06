import type { Request, Response } from 'express';
import type { CreateRoomInput } from './room-unit.interface';
import * as s from './room-unit.service';
import { asyncHandler, successResponse } from '@/app/utils';
import { AppError } from '@/app/utils';
import { getHotelId } from '@modules/room/room.helpers';

export const createRoomHandler = asyncHandler(async (req, res) => {
    const room = await s.createRoom(req.params.id as string, req.body as CreateRoomInput);
    return successResponse(res, { statusCode: 201, message: 'Room created successfully', data: room });
});

export const getRoomsByTypeHandler = asyncHandler(async (req, res) => {
    const rooms = await s.getRoomsByType(req.params.id as string);
    return successResponse(res, { statusCode: 200, message: 'Rooms fetched successfully', data: rooms });
});

export const getRoomByIdHandler = asyncHandler(async (req, res) => {
    const room = await s.getRoomById(await getHotelId(req), req.params.id as string);
    if (!room) throw new AppError(404, 'Room not found');
    return successResponse(res, { statusCode: 200, message: 'Room fetched successfully', data: room });
});

export const updateRoomHandler = asyncHandler(async (req, res) => {
    const room = await s.updateRoom(await getHotelId(req), req.params.id as string, req.body);
    return successResponse(res, { statusCode: 200, message: 'Room updated successfully', data: room });
});

export const deleteRoomHandler = asyncHandler(async (req, res) => {
    await s.deleteRoom(await getHotelId(req), req.params.id as string);
    return successResponse(res, { statusCode: 200, message: 'Room deleted successfully' });
});
