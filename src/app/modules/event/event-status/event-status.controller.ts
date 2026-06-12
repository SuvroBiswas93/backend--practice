import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventStatusService } from './event-status.service';
import type { CreateEventStatusBody, EventStatusListQueryParams, UpdateEventStatusBody } from './event-status.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventStatus = await eventStatusService.createEventStatus(hotelId, req.body as CreateEventStatusBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event status created successfully',
        data: eventStatus,
    });
});

export const getEventStatuses = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventStatuses = await eventStatusService.getEventStatuses(hotelId, req.query as EventStatusListQueryParams);

    return successResponse(res, {
        message: 'Event statuses fetched successfully',
        data: eventStatuses,
    });
});

export const getEventStatusById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventStatus = await eventStatusService.getEventStatusById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event status fetched successfully',
        data: eventStatus,
    });
});

export const updateEventStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventStatus = await eventStatusService.updateEventStatus(req.params.id as string, hotelId, req.body as UpdateEventStatusBody);

    return successResponse(res, {
        message: 'Event status updated successfully',
        data: eventStatus,
    });
});

export const deleteEventStatus = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventStatusService.deleteEventStatus(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event status deleted successfully',
    });
});
