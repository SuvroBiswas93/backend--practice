import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import type { Request, Response } from 'express';
import { type CreateMenuCategoryInput, type UpdateMenuCategoryInput } from './menu-category.interface';
import { createMenuCategory, getMenuCategories, updateMenuCategory, deleteMenuCategory } from './menu-category.service';
import { AppError } from '@/app/utils';

export const createMenuCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const category = await createMenuCategory(hotelId, req.body as CreateMenuCategoryInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Menu category created successfully',
        data: category,
    });
});

export const getMenuCategoriesHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const categories = await getMenuCategories(hotelId);

    return successResponse(res, {
        message: 'Menu categories fetched successfully',
        data: categories,
    });
});

export const updateMenuCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const category = await updateMenuCategory(req.params.id as string, hotelId, req.body as UpdateMenuCategoryInput);

    return successResponse(res, {
        message: 'Menu category updated successfully',
        data: category,
    });
});

export const deleteMenuCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const category = await deleteMenuCategory(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Menu category deleted successfully',
        data: category,
    });
});
