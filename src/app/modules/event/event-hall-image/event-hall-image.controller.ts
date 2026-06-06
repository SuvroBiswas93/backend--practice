import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import { eventHallImageService } from './event-hall-image.service';
import type { CreateEventHallImageBody, EventHallImageListQueryParams, UpdateEventHallImageBody } from './event-hall-image.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    const image = await eventHallImageService.createEventHallImage(req.body as CreateEventHallImageBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall image created successfully',
        data: image,
    });
});

export const getEventHallImages = asyncHandler(async (req: Request, res: Response) => {
    const images = await eventHallImageService.getEventHallImages(req.query as EventHallImageListQueryParams);

    return successResponse(res, {
        message: 'Event hall images fetched successfully',
        data: images,
    });
});

export const getEventHallImageById = asyncHandler(async (req: Request, res: Response) => {
    const image = await eventHallImageService.getEventHallImageById(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall image fetched successfully',
        data: image,
    });
});

export const updateEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    const image = await eventHallImageService.updateEventHallImage(req.params.id as string, req.body as UpdateEventHallImageBody);

    return successResponse(res, {
        message: 'Event hall image updated successfully',
        data: image,
    });
});

export const deleteEventHallImage = asyncHandler(async (req: Request, res: Response) => {
    await eventHallImageService.deleteEventHallImage(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall image deleted successfully',
    });
});
