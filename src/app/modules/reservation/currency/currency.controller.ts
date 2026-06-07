import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { CurrencyListQuery } from './currency.interface';
import { currencyService } from './currency.service';
import type { CreateCurrencyBody, UpdateCurrencyBody } from './currency.validation';

// ─── Get All Currencies ─────────────────────────────────────────────────────

export const getCurrencies = async (req: Request, res: Response) => {
    console.log("HIT GET ROUTE")
    try {
        const result = await currencyService.getCurrencies({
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
    } catch (error: any) {
        console.log(error)
        return errorResponse({ res, message: error.message });
    }
};

// ─── Get Currency by ID ──────────────────────────────────────────────────────

export const getCurrencyById = async (req: Request, res: Response) => {
    console.log("hit on id route")
    try {
        const currency = await currencyService.getCurrencyById(req.params.id as string);

        if (!currency) {
            return errorResponse({
                res,
                statusCode: 404,
                message: 'Currency not found',
            });
        }

        return successResponse(res, {
            message: 'Currency fetched successfully',
            data: currency,
        });
    } catch (error: any) {
        console.log(error)
        return errorResponse({ res, message: error.message });
    }
};

// ─── Create Currency ─────────────────────────────────────────────────────────

export const createCurrency = async (req: Request, res: Response) => {
    try {
        const currency = await currencyService.createCurrency(
            req.body as CreateCurrencyBody,
        );

        return successResponse(res, {
            message: 'Currency created successfully',
            data: currency,
        });
    } catch (error: any) {
        console.log(error)
        return errorResponse({ res, message: error.message });
    }
};

// ─── Update Currency ─────────────────────────────────────────────────────────

export const updateCurrency = async (req: Request, res: Response) => {
    try {
        const currency = await currencyService.updateCurrency(
            req.params.id as string,
            req.body as UpdateCurrencyBody,
        );

        return successResponse(res, {
            message: 'Currency updated successfully',
            data: currency,
        });
    } catch (error: any) {
        console.log(error)
        return errorResponse({ res, message: error.message });
    }
};

// ─── Delete Currency ─────────────────────────────────────────────────────────

export const deleteCurrency = async (req: Request, res: Response) => {
    try {
        await currencyService.deleteCurrency(req.params.id as string);

        return successResponse(res, {
            message: 'Currency deleted successfully',
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
