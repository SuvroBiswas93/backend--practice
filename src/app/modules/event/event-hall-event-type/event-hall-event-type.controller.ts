import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventHallEventTypeService } from './event-hall-event-type.service';
import type { CreateEventHallEventTypeBody, EventHallEventTypeListQueryParams } from './event-hall-event-type.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const association = await eventHallEventTypeService.createEventHallEventType(hotelId, req.body as CreateEventHallEventTypeBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall event type created successfully',
        data: association,
    });
});

export const getEventHallEventTypes = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const associations = await eventHallEventTypeService.getEventHallEventTypes(hotelId, req.query as EventHallEventTypeListQueryParams);

    return successResponse(res, {
        message: 'Event hall event types fetched successfully',
        data: associations,
    });
});

export const getEventHallEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const association = await eventHallEventTypeService.getEventHallEventType(req.params.hallId as string, req.params.typeId as string, hotelId);

    return successResponse(res, {
        message: 'Event hall event type fetched successfully',
        data: association,
    });
});

export const deleteEventHallEventType = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventHallEventTypeService.deleteEventHallEventType(req.params.hallId as string, req.params.typeId as string, hotelId);

    return successResponse(res, {
        message: 'Event hall event type deleted successfully',
    });
});
