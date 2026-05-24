import type { Request, Response } from 'express';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput } from './menu.interface';
import {
    createMenuCategory,
    getMenuCategories,
    createMenuItem,
    getMenuItemsByCategory,
    updateMenuItem,
} from './menu.service';
import { successResponse } from '@/app/utils/successResponse';
import errorResponse from '@/app/utils/errorResponse';

export const createMenuCategoryHandler = async (req: Request, res: Response) => {
    try {
        const category = await createMenuCategory(req.params.outletId as string, req.body as CreateMenuCategoryInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Menu category created successfully',
            data: category,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getMenuCategoriesHandler = async (req: Request, res: Response) => {
    try {
        const categories = await getMenuCategories(req.params.outletId as string);

        return successResponse(res, {
            message: 'Menu categories fetched successfully',
            data: categories,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const createMenuItemHandler = async (req: Request, res: Response) => {
    try {
        const item = await createMenuItem(req.body as CreateMenuItemInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Menu item created successfully',
            data: item,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getMenuItemsHandler = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.query;
        if (!categoryId) {
            return errorResponse({ res, message: 'categoryId query param is required' });
        }

        const items = await getMenuItemsByCategory(categoryId as string);

        return successResponse(res, {
            message: 'Menu items fetched successfully',
            data: items,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateMenuItemHandler = async (req: Request, res: Response) => {
    try {
        const item = await updateMenuItem(req.params.id as string, req.body as UpdateMenuItemInput);

        return successResponse(res, {
            message: 'Menu item updated successfully',
            data: item,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
