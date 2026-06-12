import { errorResponse, successResponse } from '@utils';
import type { Request, Response } from 'express';
import type { FacilityListQuery } from './facility.interface';
import { facilityService } from './facility.service';
import type { CreateFacilityBody, UpdateFacilityBody } from './facility.validation';

export const createFacility = async (req: Request, res: Response) => {
    try {
        const hotelId = req.contextHotelId;
        const facility = await facilityService.createFacility({
            ...(req.body as CreateFacilityBody),
            hotelId: hotelId!,
        });

        return successResponse(res, {
            statusCode: 201,
            message: 'Facility created successfully',
            data: facility,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getFacilities = async (req: Request, res: Response) => {
    try {
        const hotelId = req.contextHotelId;
        const result = await facilityService.getFacilities({
            ...(req.query as FacilityListQuery),
            hotelId,
            page: req.query.page ? Number(req.query.page) : 1,
            limit: req.query.limit ? Number(req.query.limit) : 10,
            search: req.query.search as string | undefined,
        });

        return successResponse(res, {
            message: 'Facilities fetched successfully',
            data: result.data,
            meta: {
                page: result.pagination.page,
                limit: result.pagination.limit,
                total: result.pagination.total,
                totalPage: result.pagination.totalPages,
            },
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getFacilityById = async (req: Request, res: Response) => {
    try {
        const facility = await facilityService.getFacilityById(req.params.id as string);

        if (!facility) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Facility not found',
            });
        }

        return successResponse(res, {
            message: 'Facility fetched successfully',
            data: facility,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateFacility = async (req: Request, res: Response) => {
    try {
        const facility = await facilityService.updateFacility(req.params.id as string, req.body as UpdateFacilityBody);

        return successResponse(res, {
            message: 'Facility updated successfully',
            data: facility,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteFacility = async (req: Request, res: Response) => {
    try {
        await facilityService.deleteFacility(req.params.id as string);

        return successResponse(res, {
            message: 'Facility deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
