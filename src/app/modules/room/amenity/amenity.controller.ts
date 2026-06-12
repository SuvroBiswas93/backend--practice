import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { amenityService } from './amenity.service';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const listAmenities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const amenities = await amenityService.listAmenities(req.query.search as string | undefined);

    return successResponse(res, {
        message: 'Amenities fetched successfully',
        data: amenities,
    });
});

export const addAmenityToRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const result = await amenityService.addAmenityToRoomType(hotelId, req.params.id as string, req.params.amenityId as string);

    return successResponse(res, {
        statusCode: 201,
        message: 'Amenity added to room type',
        data: result,
    });
});

export const removeAmenityFromRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await amenityService.removeAmenityFromRoomType(hotelId, req.params.id as string, req.params.amenityId as string);

    return successResponse(res, {
        message: 'Amenity removed from room type',
    });
});
