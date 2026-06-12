import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventHallService } from './event-hall.service';
import type { CreateEventHallBody, EventHallAvailabilityQueryParams, EventHallListQueryParams, EventHallSlugQueryParams, UpdateEventHallBody } from './event-hall.validation';

export const createEventHall = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hall = await eventHallService.createEventHall(hotelId, req.body as CreateEventHallBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall created successfully',
        data: hall,
    });
});

export const getEventHalls = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const halls = await eventHallService.getEventHalls(hotelId, req.query as EventHallListQueryParams);

    return successResponse(res, {
        message: 'Event halls fetched successfully',
        data: halls,
    });
});

export const getEventHallBySlug = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hall = await eventHallService.getEventHallBySlug(req.params.slug as string, hotelId);

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    return successResponse(res, {
        message: 'Event hall fetched successfully',
        data: hall,
    });
});

export const getEventHallById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hall = await eventHallService.getEventHallById(req.params.id as string, hotelId);

    if (!hall) {
        throw new AppError(404, 'Event hall not found');
    }

    return successResponse(res, {
        message: 'Event hall fetched successfully',
        data: hall,
    });
});

export const updateEventHall = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hall = await eventHallService.updateEventHall(req.params.id as string, hotelId, req.body as UpdateEventHallBody);

    return successResponse(res, {
        message: 'Event hall updated successfully',
        data: hall,
    });
});

export const deleteEventHall = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventHallService.deleteEventHall(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event hall deleted successfully',
    });
});

export const getEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await eventHallService.getEventHallAvailability(req.params.id as string, hotelId, req.query as unknown as EventHallAvailabilityQueryParams);

    return successResponse(res, {
        message: 'Event hall availability fetched successfully',
        data: availability,
    });
});
