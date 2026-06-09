import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput, type UpdateMenuCategoryInput } from './menu.interface';
import {
    createMenuCategory,
    createMenuItem,
    getMenuCategories,
    getMenuItemsByCategory,
    getAllMenuItems,
    updateMenuItem,
    updateMenuCategory,
    deleteMenuCategory,
    deleteMenuItem,
} from './menu.service';

export const createMenuCategoryHandler = async (req: Request, res: Response) => {
    try {
        const category = await createMenuCategory(req.body as CreateMenuCategoryInput);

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
        const categories = await getMenuCategories();

        return successResponse(res, {
            message: 'Menu categories fetched successfully',
            data: categories,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateMenuCategoryHandler = async (req: Request, res: Response) => {
    try {
        const category = await updateMenuCategory(req.params.id as string, req.body as UpdateMenuCategoryInput);

        return successResponse(res, {
            message: 'Menu category updated successfully',
            data: category,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const deleteMenuCategoryHandler = async (req: Request, res: Response) => {
    try {
        const category = await deleteMenuCategory(req.params.id as string);

        return successResponse(res, {
            message: 'Menu category deleted successfully',
            data: category,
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

        if (categoryId) {
            const items = await getMenuItemsByCategory(categoryId as string);
            return successResponse(res, { message: 'Menu items fetched successfully', data: items });
        }

        const items = await getAllMenuItems();
        return successResponse(res, { message: 'Menu items fetched successfully', data: items });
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

export const deleteMenuItemHandler = async (req: Request, res: Response) => {
    try {
        const item = await deleteMenuItem(req.params.id as string);

        return successResponse(res, {
            message: 'Menu item deleted successfully',
            data: item,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
