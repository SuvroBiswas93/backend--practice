import type { Request, Response } from 'express';
import type { CreateRoomTypeInput } from './room-type.interface';
import * as s from './room-type.service';
import { asyncHandler, successResponse } from '@/app/utils';
import { AppError } from '@/app/utils';
import { getHotelId } from '@modules/room/room.helpers';

export const createRoomTypeHandler = asyncHandler(async (req, res) => {
    const roomType = await s.createRoomType(await getHotelId(req), req.body as CreateRoomTypeInput);
    return successResponse(res, { statusCode: 201, message: 'Room type created successfully', data: roomType });
});

export const getRoomTypesHandler = asyncHandler(async (req, res) => {
    const roomTypes = await s.getRoomTypes(await getHotelId(req));
    return successResponse(res, { statusCode: 200, message: 'Room types fetched successfully', data: roomTypes });
});

export const getRoomTypeByIdHandler = asyncHandler(async (req, res) => {
    const roomType = await s.getRoomTypeById(await getHotelId(req), req.params.id as string);
    if (!roomType) throw new AppError(404, 'Room type not found');
    return successResponse(res, { statusCode: 200, message: 'Room type fetched successfully', data: roomType });
});

export const updateRoomTypeHandler = asyncHandler(async (req, res) => {
    const roomType = await s.updateRoomType(await getHotelId(req), req.params.id as string, req.body);
    return successResponse(res, { statusCode: 200, message: 'Room type updated successfully', data: roomType });
});

export const deleteRoomTypeHandler = asyncHandler(async (req, res) => {
    await s.deleteRoomType(await getHotelId(req), req.params.id as string);
    return successResponse(res, { statusCode: 200, message: 'Room type deleted successfully' });
});
