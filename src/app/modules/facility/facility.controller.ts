import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { facilityService } from './facility.service';
import type { CreateFacilityBody, FacilityListQueryParams, UpdateFacilityBody } from './facility.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

const resolveHotelId = (req: Request): string | undefined => {
    return (
        req.contextHotelId ||
        (typeof req.query?.hotelId === 'string' ? req.query.hotelId : undefined) ||
        (typeof req.body?.hotelId === 'string' ? req.body.hotelId : undefined)
    );
};

export const createFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = resolveHotelId(req);
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const facility = await facilityService.createFacility(hotelId, req.body as CreateFacilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Facility created successfully',
        data: facility,
    });
});

export const getFacilities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = resolveHotelId(req);
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const facilities = await facilityService.getFacilities(hotelId, req.query as FacilityListQueryParams);

    return successResponse(res, {
        message: 'Facilities fetched successfully',
        data: facilities,
    });
});

export const getFacilityById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = resolveHotelId(req);
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const facility = await facilityService.getFacilityById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Facility fetched successfully',
        data: facility,
    });
});

export const updateFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = resolveHotelId(req);
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const facility = await facilityService.updateFacility(req.params.id as string, hotelId, req.body as UpdateFacilityBody);

    return successResponse(res, {
        message: 'Facility updated successfully',
        data: facility,
    });
});

export const deleteFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = resolveHotelId(req);
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await facilityService.deleteFacility(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Facility deleted successfully',
    });
});
