import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventHallImageService } from './event-hall-image.service';
import type { CreateEventHallImageBody, EventHallImageListQueryParams, UpdateEventHallImageBody } from './event-hall-image.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const image = await eventHallImageService.createEventHallImage(hotelId, req.body as CreateEventHallImageBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall image created successfully',
        data: image,
    });
});

export const getEventHallImages = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const images = await eventHallImageService.getEventHallImages(hotelId, req.query as EventHallImageListQueryParams);

    return successResponse(res, {
        message: 'Event hall images fetched successfully',
        data: images,
    });
});

export const getEventHallImageById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const image = await eventHallImageService.getEventHallImageById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event hall image fetched successfully',
        data: image,
    });
});

export const updateEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const image = await eventHallImageService.updateEventHallImage(req.params.id as string, hotelId, req.body as UpdateEventHallImageBody);

    return successResponse(res, {
        message: 'Event hall image updated successfully',
        data: image,
    });
});

export const deleteEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventHallImageService.deleteEventHallImage(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event hall image deleted successfully',
    });
});
