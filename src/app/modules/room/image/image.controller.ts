import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { imageService } from './image.service';
import type { UpdateImageBody } from './image.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const uploadRoomImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    if (!req.file) throw new AppError(400, 'Image file is required');

    const image = await imageService.uploadRoomImage(hotelId ?? null, req.params.id as string, req.file.buffer, req.file.mimetype, req.file.originalname);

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

    await imageService.deleteRoomImage(hotelId ?? null, req.params.id as string, req.params.imageId as string);

    return successResponse(res, {
        message: 'Image deleted successfully',
    });
});

export const updateRoomImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    if (!req.file) throw new AppError(400, 'Image file is required');

    const image = await imageService.updateRoomImage(hotelId ?? null, req.params.id as string, req.params.imageId as string, req.body as UpdateImageBody, {
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        originalname: req.file.originalname,
    });

    return successResponse(res, {
        message: 'Image updated successfully',
        data: image,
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
