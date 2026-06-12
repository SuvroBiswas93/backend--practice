import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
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
    const userId = req.user?.id;
    const userRole = req.user?.role?.name;
    if (!userId) throw new AppError(401, 'Authentication required');

    const result = await hotelService.getHotels({
        ...(req.query as HotelListQuery),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        search: req.query.search as string | undefined,
        userId,
        userRole,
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
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hotel = await hotelService.getHotelBySlug(req.params.slug as string);

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    return successResponse(res, {
        message: 'Hotel fetched successfully',
        data: hotel,
    });
});

export const getHotelById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hotel = await hotelService.getHotelById(hotelId);

    if (!hotel) {
        throw new AppError(404, 'Hotel not found');
    }

    return successResponse(res, {
        message: 'Hotel fetched successfully',
        data: hotel,
    });
});

export const updateHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hotel = await hotelService.updateHotel(hotelId, req.body as UpdateHotelBody);

    return successResponse(res, {
        message: 'Hotel updated successfully',
        data: hotel,
    });
});

export const deleteHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await hotelService.deleteHotel(hotelId);

    return successResponse(res, {
        message: 'Hotel deleted successfully',
    });
});

export const hardDeleteHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    await hotelService.hardDeleteHotel(hotelId);

    return successResponse(res, {
        message: 'Hotel permanently deleted successfully',
    });
});

export const publishHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hotel = await hotelService.publishHotel(hotelId);

    return successResponse(res, {
        message: 'Hotel published successfully',
        data: hotel,
    });
});

export const unpublishHotel = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const hotel = await hotelService.unpublishHotel(hotelId);

    return successResponse(res, {
        message: 'Hotel unpublished successfully',
        data: hotel,
    });
});
