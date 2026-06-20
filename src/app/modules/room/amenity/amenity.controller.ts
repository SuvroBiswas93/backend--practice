import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import { amenityService } from './amenity.service';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const getAmenityById = asyncHandler(async (req: Request, res: Response) => {
    const amenity = await amenityService.getAmenityById(req.params.amenityId as string);

    return successResponse(res, {
        message: 'Amenity fetched successfully',
        data: amenity,
    });
});

export const listAmenities = asyncHandler(async (req: Request, res: Response) => {
    const amenities = await amenityService.listAmenities(req.query.search as string | undefined);

    return successResponse(res, {
        message: 'Amenities fetched successfully',
        data: amenities,
    });
});

export const addAmenityToRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const result = await amenityService.addAmenityToRoomType(hotelId, req.params.id as string, req.params.amenityId as string);

    return successResponse(res, {
        statusCode: 201,
        message: 'Amenity added to room type',
        data: result,
    });
});

export const removeAmenityFromRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    await amenityService.removeAmenityFromRoomType(hotelId, req.params.id as string, req.params.amenityId as string);

    return successResponse(res, {
        message: 'Amenity removed from room type',
    });
});

export const updateAmenityForRoomType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const result = await amenityService.updateAmenityForRoomType(hotelId, req.params.id as string, req.params.amenityId as string, req.body);

    return successResponse(res, {
        message: 'Amenity link updated successfully',
        data: result,
    });
});
