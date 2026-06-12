import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { RoomTypeListQueryParams } from './room-type.validation';
import { roomTypeService } from './room-type.service';
import type { CreateRoomTypeBody, UpdateRoomTypeBody } from './room-type.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const roomType = await roomTypeService.createRoomType(hotelId, req.body as CreateRoomTypeBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Room type created successfully',
        data: roomType,
    });
});

export const getRoomTypes = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const roomTypes = await roomTypeService.getRoomTypes(hotelId, req.query as RoomTypeListQueryParams);

    return successResponse(res, {
        message: 'Room types fetched successfully',
        data: roomTypes,
    });
});

export const getRoomTypeById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const roomType = await roomTypeService.getRoomTypeById(req.params.id as string, hotelId);

    if (!roomType) {
        throw new AppError(404, 'Room type not found');
    }

    return successResponse(res, {
        message: 'Room type fetched successfully',
        data: roomType,
    });
});

export const updateRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const roomType = await roomTypeService.updateRoomType(req.params.id as string, hotelId, req.body as UpdateRoomTypeBody);

    return successResponse(res, {
        message: 'Room type updated successfully',
        data: roomType,
    });
});

export const deleteRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await roomTypeService.deleteRoomType(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room type deleted successfully',
    });
});
