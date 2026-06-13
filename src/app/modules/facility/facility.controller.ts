import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { facilityService } from './facility.service';
import type { CreateFacilityBody, FacilityListQueryParams, UpdateFacilityBody } from './facility.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const facility = await facilityService.createFacility(hotelId, req.body as CreateFacilityBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Facility created successfully',
        data: facility,
    });
});

export const getFacilities = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const facilities = await facilityService.getFacilities(hotelId ?? null, req.query as FacilityListQueryParams);

    return successResponse(res, {
        message: 'Facilities fetched successfully',
        data: facilities,
    });
});

export const getFacilityById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const facility = await facilityService.getFacilityById(req.params.id as string, hotelId ?? null);

    if (!facility) {
        throw new AppError(404, 'Facility not found');
    }

    return successResponse(res, {
        message: 'Facility fetched successfully',
        data: facility,
    });
});

export const updateFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const facility = await facilityService.updateFacility(req.params.id as string, hotelId ?? null, req.body as UpdateFacilityBody);

    return successResponse(res, {
        message: 'Facility updated successfully',
        data: facility,
    });
});

export const deleteFacility = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    await facilityService.deleteFacility(req.params.id as string, hotelId ?? null);

    return successResponse(res, {
        message: 'Facility deleted successfully',
    });
});
