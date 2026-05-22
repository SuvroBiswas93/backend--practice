import type { Request, Response } from 'express';
import { hotelService } from './hotel.service';
import type { HotelListQuery } from './hotel.interface';
import type { CreateHotelBody, UpdateHotelBody } from './hotel.validation';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createHotel = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.createHotel(req.body as CreateHotelBody);

        return successResponse(res, {
            statusCode: 201,
            message: 'Hotel created successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getHotels = async (req: Request, res: Response) => {
    try {
        const result = await hotelService.getHotels({
            ...(req.query as HotelListQuery),
            page: req.query.page ? Number(req.query.page) : 1,
            limit: req.query.limit ? Number(req.query.limit) : 10,
            search: req.query.search as string | undefined,
        });

        return successResponse(res, {
            message: 'Hotels fetched successfully',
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

export const getHotelBySlug = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.getHotelBySlug(req.params.slug as string);

        if (!hotel) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Hotel not found',
            });
        }

        return successResponse(res, {
            message: 'Hotel fetched successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getHotelById = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.getHotelById(req.params.id as string);

        if (!hotel) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Hotel not found',
            });
        }

        return successResponse(res, {
            message: 'Hotel fetched successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateHotel = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.updateHotel(req.params.id as string, req.body as UpdateHotelBody);

        return successResponse(res, {
            message: 'Hotel updated successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteHotel = async (req: Request, res: Response) => {
    try {
        await hotelService.deleteHotel(req.params.id as string);

        return successResponse(res, {
            message: 'Hotel deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const publishHotel = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.publishHotel(req.params.id as string);

        return successResponse(res, {
            message: 'Hotel published successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const unpublishHotel = async (req: Request, res: Response) => {
    try {
        const hotel = await hotelService.unpublishHotel(req.params.id as string);

        return successResponse(res, {
            message: 'Hotel unpublished successfully',
            data: hotel,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
