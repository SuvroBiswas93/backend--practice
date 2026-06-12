import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventHallAvailabilityService } from './event-hall-availability.service';
import type { CreateEventHallAvailabilityBody, EventHallAvailabilityListQueryParams, UpdateEventHallAvailabilityBody } from './event-hall-availability.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await eventHallAvailabilityService.createEventHallAvailability(hotelId, req.body as CreateEventHallAvailabilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall availability created successfully',
        data: availability,
    });
});

export const getEventHallAvailabilities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availabilities = await eventHallAvailabilityService.getEventHallAvailabilities(hotelId, req.query as EventHallAvailabilityListQueryParams);

    return successResponse(res, {
        message: 'Event hall availabilities fetched successfully',
        data: availabilities,
    });
});

export const getEventHallAvailabilityById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await eventHallAvailabilityService.getEventHallAvailabilityById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event hall availability fetched successfully',
        data: availability,
    });
});

export const updateEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const availability = await eventHallAvailabilityService.updateEventHallAvailability(req.params.id as string, hotelId, req.body as UpdateEventHallAvailabilityBody);

    return successResponse(res, {
        message: 'Event hall availability updated successfully',
        data: availability,
    });
});

export const deleteEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventHallAvailabilityService.deleteEventHallAvailability(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event hall availability deleted successfully',
    });
});
