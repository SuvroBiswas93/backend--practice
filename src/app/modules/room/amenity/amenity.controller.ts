import type { Request, Response } from 'express';
import * as s from './amenity.service';
import { asyncHandler, successResponse } from '@/app/utils';
import { getHotelId } from '@modules/room/room.helpers';

export const listAmenitiesHandler = asyncHandler(async (_req, res) => {
    const amenities = await s.listAmenities();
    return successResponse(res, { statusCode: 200, message: 'Amenities fetched successfully', data: amenities });
});

export const addAmenityToRoomTypeHandler = asyncHandler(async (req, res) => {
    const result = await s.addAmenityToRoomType(await getHotelId(req), req.params.id as string, req.params.amenityId as string);
    return successResponse(res, { statusCode: 201, message: 'Amenity added to room type', data: result });
});

export const removeAmenityFromRoomTypeHandler = asyncHandler(async (req, res) => {
    await s.removeAmenityFromRoomType(await getHotelId(req), req.params.id as string, req.params.amenityId as string);
    return successResponse(res, { statusCode: 200, message: 'Amenity removed from room type' });
});
