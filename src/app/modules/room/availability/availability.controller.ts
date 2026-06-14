import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { roomAvailabilityService } from './availability.service';
import type { CreateRoomAvailabilityBody, RoomAvailabilityListQueryParams, UpdateRoomAvailabilityBody } from './availability.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createRoomAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await roomAvailabilityService.createRoomAvailability(hotelId, req.body as CreateRoomAvailabilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Room availability created successfully',
        data: availability,
    });
});

export const getRoomAvailabilities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availabilities = await roomAvailabilityService.getRoomAvailabilities(hotelId, req.query as RoomAvailabilityListQueryParams);

    return successResponse(res, {
        message: 'Room availabilities fetched successfully',
        data: availabilities,
    });
});

export const getRoomAvailabilityById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await roomAvailabilityService.getRoomAvailabilityById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room availability fetched successfully',
        data: availability,
    });
});

export const updateRoomAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await roomAvailabilityService.updateRoomAvailability(req.params.id as string, hotelId, req.body as UpdateRoomAvailabilityBody);

    return successResponse(res, {
        message: 'Room availability updated successfully',
        data: availability,
    });
});

export const deleteRoomAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await roomAvailabilityService.deleteRoomAvailability(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Room availability deleted successfully',
    });
});
