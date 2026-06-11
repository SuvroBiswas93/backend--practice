import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError, errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { HotelListQuery } from './hotel.interface';
import { hotelService } from './hotel.service';
import type { CreateHotelBody, UpdateHotelBody } from './hotel.validation';

export const createHotel = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) throw new AppError(401, 'Authentication required');

    const hotel = await hotelService.createHotel(req.body as CreateHotelBody, userId);

    return successResponse(res, {
        statusCode: 201,
        message: 'Hotel created successfully',
        data: hotel,
    });
});

export const getHotels = asyncHandler(async (req: Request, res: Response) => {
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
});

export const getHotelBySlug = asyncHandler(async (req: Request, res: Response) => {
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
});

export const getHotelById = asyncHandler(async (req: Request, res: Response) => {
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
});

export const updateHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotel = await hotelService.updateHotel(req.params.id as string, req.body as UpdateHotelBody);

    return successResponse(res, {
        message: 'Hotel updated successfully',
        data: hotel,
    });
});

export const deleteHotel = asyncHandler(async (req: Request, res: Response) => {
    await hotelService.deleteHotel(req.params.id as string);

    return successResponse(res, {
        message: 'Hotel deleted successfully',
    });
});

export const hardDeleteHotel = asyncHandler(async (req: Request, res: Response) => {
    await hotelService.hardDeleteHotel(req.params.id as string);

    return successResponse(res, {
        message: 'Hotel permanently deleted successfully',
    });
});

export const publishHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotel = await hotelService.publishHotel(req.params.id as string);

    return successResponse(res, {
        message: 'Hotel published successfully',
        data: hotel,
    });
});

export const unpublishHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotel = await hotelService.unpublishHotel(req.params.id as string);

    return successResponse(res, {
        message: 'Hotel unpublished successfully',
        data: hotel,
    });
});
