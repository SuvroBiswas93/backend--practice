import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import { eventHallAvailabilityService } from './event-hall-availability.service';
import type { CreateEventHallAvailabilityBody, EventHallAvailabilityListQueryParams, UpdateEventHallAvailabilityBody } from './event-hall-availability.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const availability = await eventHallAvailabilityService.createEventHallAvailability(req.body as CreateEventHallAvailabilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall availability created successfully',
        data: availability,
    });
});

export const getEventHallAvailabilities = asyncHandler(async (req: Request, res: Response) => {
    const availabilities = await eventHallAvailabilityService.getEventHallAvailabilities(req.query as EventHallAvailabilityListQueryParams);

    return successResponse(res, {
        message: 'Event hall availabilities fetched successfully',
        data: availabilities,
    });
});

export const getEventHallAvailabilityById = asyncHandler(async (req: Request, res: Response) => {
    const availability = await eventHallAvailabilityService.getEventHallAvailabilityById(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall availability fetched successfully',
        data: availability,
    });
});

export const updateEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    const availability = await eventHallAvailabilityService.updateEventHallAvailability(req.params.id as string, req.body as UpdateEventHallAvailabilityBody);

    return successResponse(res, {
        message: 'Event hall availability updated successfully',
        data: availability,
    });
});

export const deleteEventHallAvailability = asyncHandler(async (req: Request, res: Response) => {
    await eventHallAvailabilityService.deleteEventHallAvailability(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall availability deleted successfully',
    });
});
