import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { imageService } from './image.service';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const uploadRoomImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    if (!req.file) throw new AppError(400, 'Image file is required');

    const image = await imageService.uploadRoomImage(hotelId, req.params.id as string, req.file.buffer, req.file.mimetype, req.file.originalname);

    return successResponse(res, {
        statusCode: 201,
        message: 'Image uploaded successfully',
        data: image,
    });
});

export const getRoomImages = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const images = await imageService.getRoomImages(hotelId ?? null, req.params.id as string);

    return successResponse(res, {
        message: 'Room images fetched successfully',
        data: images,
    });
});

export const deleteRoomImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await imageService.deleteRoomImage(hotelId, req.params.id as string, req.params.imageId as string);

    return successResponse(res, {
        message: 'Image deleted successfully',
    });
});

export const getAllHotelImages = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const images = await imageService.getAllHotelImages(hotelId ?? null);

    return successResponse(res, {
        message: 'All room images fetched successfully',
        data: images,
    });
});
