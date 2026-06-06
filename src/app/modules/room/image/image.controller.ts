import type { Request, Response } from 'express';
import * as s from './image.service';
import { asyncHandler, successResponse } from '@/app/utils';
import { AppError } from '@/app/utils';
import { getHotelId } from '@modules/room/room.helpers';

export const uploadRoomImageHandler = asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError(400, 'Image file is required');
    const image = await s.uploadRoomImage(await getHotelId(req), req.params.id as string, req.file.buffer, req.file.mimetype, req.file.originalname);
    return successResponse(res, { statusCode: 201, message: 'Image uploaded successfully', data: image });
});

export const getRoomImagesHandler = asyncHandler(async (req, res) => {
    const images = await s.getRoomImages(await getHotelId(req), req.params.id as string);
    return successResponse(res, { statusCode: 200, message: 'Room images fetched successfully', data: images });
});

export const deleteRoomImageHandler = asyncHandler(async (req, res) => {
    await s.deleteRoomImage(await getHotelId(req), req.params.id as string, req.params.imageId as string);
    return successResponse(res, { statusCode: 200, message: 'Image deleted successfully' });
});
