import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import { eventHallPricingService } from './event-hall-pricing.service';
import type { CreateEventHallPricingBody, EventHallPricingListQueryParams, UpdateEventHallPricingBody } from './event-hall-pricing.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createEventHallPricing = asyncHandler(async (req: Request, res: Response) => {
    const pricing = await eventHallPricingService.createEventHallPricing(req.body as CreateEventHallPricingBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Event hall pricing created successfully',
        data: pricing,
    });
});

export const getEventHallPricings = asyncHandler(async (req: Request, res: Response) => {
    const pricings = await eventHallPricingService.getEventHallPricings(req.query as EventHallPricingListQueryParams);

    return successResponse(res, {
        message: 'Event hall pricings fetched successfully',
        data: pricings,
    });
});

export const getEventHallPricingById = asyncHandler(async (req: Request, res: Response) => {
    const pricing = await eventHallPricingService.getEventHallPricingById(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall pricing fetched successfully',
        data: pricing,
    });
});

export const updateEventHallPricing = asyncHandler(async (req: Request, res: Response) => {
    const pricing = await eventHallPricingService.updateEventHallPricing(req.params.id as string, req.body as UpdateEventHallPricingBody);

    return successResponse(res, {
        message: 'Event hall pricing updated successfully',
        data: pricing,
    });
});

export const deleteEventHallPricing = asyncHandler(async (req: Request, res: Response) => {
    await eventHallPricingService.deleteEventHallPricing(req.params.id as string);

    return successResponse(res, {
        message: 'Event hall pricing deleted successfully',
    });
});
