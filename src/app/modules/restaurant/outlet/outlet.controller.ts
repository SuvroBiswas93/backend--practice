import type { Request, Response } from 'express';
import { type CreateOutletInput, type UpdateOutletInput } from './outlet.interface';
import { createOutlet, getOutletsForList, getOutletById, updateOutlet, toggleOutletStatus } from './outlet.service';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

const getHotelId = (req: Request): string => {
    return (req as any).user?.hotelId || 'mock-hotel-123';
};

export const createOutletHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlet = await createOutlet(hotelId, req.body as CreateOutletInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Restaurant outlet created successfully',
            data: outlet,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getAllOutletsHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlets = await getOutletsForList(hotelId);

        return successResponse(res, {
            message: 'Restaurant outlets fetched successfully',
            data: outlets,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getOutletByIdHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlet = await getOutletById(hotelId, req.params.id as string);

        if (!outlet) {
            return errorResponse({ res, statusCode: 404, message: 'Outlet not found' });
        }

        return successResponse(res, {
            message: 'Outlet fetched successfully',
            data: outlet,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateOutletHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlet = await updateOutlet(hotelId, req.params.id as string, req.body as UpdateOutletInput);

        return successResponse(res, {
            message: 'Outlet updated successfully',
            data: outlet,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const toggleOutletStatusHandler = async (req: Request, res: Response) => {
    try {
        const hotelId = getHotelId(req);
        const outlet = await toggleOutletStatus(hotelId, req.params.id as string, req.body.isActive as boolean);

        return successResponse(res, {
            message: 'Outlet status updated successfully',
            data: outlet,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
