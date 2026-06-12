import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { eventHallFacilityService } from './event-hall-facility.service';
import type { CreateEventHallFacilityBody, EventHallFacilityListQueryParams } from './event-hall-facility.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const association = await eventHallFacilityService.createEventHallFacility(hotelId, req.body as CreateEventHallFacilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall facility created successfully',
        data: association,
    });
});

export const getEventHallFacilities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const associations = await eventHallFacilityService.getEventHallFacilities(hotelId, req.query as EventHallFacilityListQueryParams);

    return successResponse(res, {
        message: 'Event hall facilities fetched successfully',
        data: associations,
    });
});

export const getEventHallFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const association = await eventHallFacilityService.getEventHallFacility(req.params.hallId as string, req.params.facilityId as string, hotelId);

    return successResponse(res, {
        message: 'Event hall facility fetched successfully',
        data: association,
    });
});

export const deleteEventHallFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await eventHallFacilityService.deleteEventHallFacility(req.params.hallId as string, req.params.facilityId as string, hotelId);

    return successResponse(res, {
        message: 'Event hall facility deleted successfully',
    });
});
