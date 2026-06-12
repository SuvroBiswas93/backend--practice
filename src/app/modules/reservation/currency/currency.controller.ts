import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { CurrencyListQuery } from './currency.interface';
import { currencyService } from './currency.service';
import type { CreateCurrencyBody, UpdateCurrencyBody } from './currency.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const getCurrencies = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const result = await currencyService.getCurrencies(hotelId ?? null, {
        ...(req.query as CurrencyListQuery),
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        search: req.query.search as string | undefined,
    });

    return successResponse(res, {
        message: 'Currencies fetched successfully',
        data: result.data,
        meta: {
            page: result.pagination.page,
            limit: result.pagination.limit,
            total: result.pagination.total,
            totalPage: result.pagination.totalPages,
        },
    });
});

export const getCurrencyById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const currency = await currencyService.getCurrencyById(req.params.id as string, hotelId ?? null);

    if (!currency) {
        throw new AppError(404, 'Currency not found');
    }

    return successResponse(res, {
        message: 'Currency fetched successfully',
        data: currency,
    });
});

export const createCurrency = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const currency = await currencyService.createCurrency(hotelId, req.body as CreateCurrencyBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Currency created successfully',
        data: currency,
    });
});

export const updateCurrency = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    const currency = await currencyService.updateCurrency(req.params.id as string, hotelId ?? null, req.body as UpdateCurrencyBody);

    return successResponse(res, {
        message: 'Currency updated successfully',
        data: currency,
    });
});

export const deleteCurrency = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;

    await currencyService.deleteCurrency(req.params.id as string, hotelId ?? null);

    return successResponse(res, {
        message: 'Currency deleted successfully',
    });
});
