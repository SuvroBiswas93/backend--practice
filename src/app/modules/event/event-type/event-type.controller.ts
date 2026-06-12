import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventTypeService } from './event-type.service';
import type { CreateEventTypeBody, EventTypeListQueryParams, UpdateEventTypeBody } from './event-type.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventType = await eventTypeService.createEventType(hotelId, req.body as CreateEventTypeBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event type created successfully',
        data: eventType,
    });
});

export const getEventTypes = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventTypes = await eventTypeService.getEventTypes(hotelId, req.query as EventTypeListQueryParams);

    return successResponse(res, {
        message: 'Event types fetched successfully',
        data: eventTypes,
    });
});

export const getEventTypeById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventType = await eventTypeService.getEventTypeById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event type fetched successfully',
        data: eventType,
    });
});

export const updateEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const eventType = await eventTypeService.updateEventType(req.params.id as string, hotelId, req.body as UpdateEventTypeBody);

    return successResponse(res, {
        message: 'Event type updated successfully',
        data: eventType,
    });
});

export const deleteEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventTypeService.deleteEventType(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Event type deleted successfully',
    });
});
