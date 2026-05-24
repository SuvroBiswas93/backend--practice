import type { Request, Response } from 'express';
import {
    createIngredient,
    getIngredientsByOutlet,
    createStockLocation,
    getStockLocationsByOutlet,
    createSupplier,
    getSuppliersByOutlet,
    updateSupplier,
    createPurchase,
    getPurchasesByOutlet,
} from './inventory.service';
import type {
    CreateIngredientInput,
    CreateStockLocationInput,
    CreateSupplierInput,
    UpdateSupplierInput,
    CreatePurchaseInput,
} from './inventory.interface';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

// --- Ingredients ---

export const createIngredientHandler = async (req: Request, res: Response) => {
    try {
        const ingredient = await createIngredient(req.body as CreateIngredientInput);
        return successResponse(res, { statusCode: 201, message: 'Ingredient created successfully', data: ingredient });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getIngredientsByOutletHandler = async (req: Request, res: Response) => {
    try {
        const ingredients = await getIngredientsByOutlet(req.params.outletId as string);
        return successResponse(res, { message: 'Ingredients fetched successfully', data: ingredients });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// --- Stock Locations ---

export const createStockLocationHandler = async (req: Request, res: Response) => {
    try {
        const location = await createStockLocation(req.body as CreateStockLocationInput);
        return successResponse(res, { statusCode: 201, message: 'Stock location created successfully', data: location });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getStockLocationsByOutletHandler = async (req: Request, res: Response) => {
    try {
        const locations = await getStockLocationsByOutlet(req.params.outletId as string);
        return successResponse(res, { message: 'Stock locations fetched successfully', data: locations });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// --- Suppliers ---

export const createSupplierHandler = async (req: Request, res: Response) => {
    try {
        const supplier = await createSupplier(req.body as CreateSupplierInput);
        return successResponse(res, { statusCode: 201, message: 'Supplier created successfully', data: supplier });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getSuppliersByOutletHandler = async (req: Request, res: Response) => {
    try {
        const suppliers = await getSuppliersByOutlet(req.params.outletId as string);
        return successResponse(res, { message: 'Suppliers fetched successfully', data: suppliers });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateSupplierHandler = async (req: Request, res: Response) => {
    try {
        const supplier = await updateSupplier(req.params.id as string, req.body as UpdateSupplierInput);
        return successResponse(res, { message: 'Supplier updated successfully', data: supplier });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

// --- Purchases ---

export const createPurchaseHandler = async (req: Request, res: Response) => {
    try {
        const purchase = await createPurchase(req.body as CreatePurchaseInput);
        return successResponse(res, { statusCode: 201, message: 'Purchase created successfully', data: purchase });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getPurchasesByOutletHandler = async (req: Request, res: Response) => {
    try {
        const purchases = await getPurchasesByOutlet(req.params.outletId as string);
        return successResponse(res, { message: 'Purchases fetched successfully', data: purchases });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
