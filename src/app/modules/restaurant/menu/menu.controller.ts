import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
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
    uploadMenuItemImage,
} from './menu.service';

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
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const categories = await getMenuCategories(hotelId);

    return successResponse(res, {
        message: 'Menu categories fetched successfully',
        data: categories,
    });
});

export const updateMenuCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const category = await updateMenuCategory(req.params.id as string, hotelId, req.body as UpdateMenuCategoryInput);

    return successResponse(res, {
        message: 'Menu category updated successfully',
        data: category,
    });
});

export const deleteMenuCategoryHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const category = await deleteMenuCategory(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Menu category deleted successfully',
        data: category,
    });
});

export const createMenuItemHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const body = req.body;
    const data: CreateMenuItemInput = {
        categoryId: body.categoryId,
        name: body.name,
        price: parseFloat(body.price),
        availability: body.availability ?? undefined,
        imageUrl: body.imageUrl ?? undefined,
    };

    const item = await createMenuItem(hotelId, data, req.file);

    return successResponse(res, {
        statusCode: 201,
        message: 'Menu item created successfully',
        data: item,
    });
});

export const getMenuItemsHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const { categoryId } = req.query;

    if (categoryId) {
        const items = await getMenuItemsByCategory(hotelId, categoryId as string);
        return successResponse(res, { message: 'Menu items fetched successfully', data: items });
    }

    const items = await getAllMenuItems(hotelId);
    return successResponse(res, { message: 'Menu items fetched successfully', data: items });
});

export const updateMenuItemHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const body = req.body;

    let imageUrl: string | undefined = body.imageUrl ?? undefined;
    if (req.file) {
        imageUrl = await uploadMenuItemImage(hotelId, req.params.id as string, req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    const data: UpdateMenuItemInput = {
        ...(body.categoryId && { categoryId: body.categoryId }),
        ...(body.name && { name: body.name }),
        ...(body.price && { price: parseFloat(body.price) }),
        ...(body.availability && { availability: body.availability }),
        ...(imageUrl !== undefined && { imageUrl }),
    };

    const item = await updateMenuItem(req.params.id as string, hotelId, data);

    return successResponse(res, {
        message: 'Menu item updated successfully',
        data: item,
    });
});

export const deleteMenuItemHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const item = await deleteMenuItem(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Menu item deleted successfully',
        data: item,
    });
});
