import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { type CreateMenuItemInput, type UpdateMenuItemInput } from './menu-item.interface';
import { createMenuItem, getMenuItemsByCategory, getAllMenuItems, updateMenuItem, deleteMenuItem, uploadMenuItemImage } from './menu-item.service';

export const createMenuItemHandler = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body;
    const data: CreateMenuItemInput = {
        categoryId: body.categoryId,
        name: body.name,
        price: parseFloat(body.price),
        availability: body.availability ?? undefined,
        imageUrl: body.imageUrl ?? undefined,
    };

    const item = await createMenuItem(req.contextHotelId ?? null, data, req.file);

    return successResponse(res, {
        statusCode: 201,
        message: 'Menu item created successfully',
        data: item,
    });
});

export const getMenuItemsHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const { categoryId } = req.query;

    if (categoryId) {
        const items = await getMenuItemsByCategory(hotelId, categoryId as string);
        return successResponse(res, { message: 'Menu items fetched successfully', data: items });
    }

    const items = await getAllMenuItems(hotelId);
    return successResponse(res, { message: 'Menu items fetched successfully', data: items });
});

export const updateMenuItemHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const body = req.body;

    let imageUrl: string | undefined = body.imageUrl ?? undefined;
    if (req.file) {
        if (!hotelId) throw new AppError(400, 'Hotel ID is required for image upload');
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
    const hotelId = req.contextHotelId ?? null;

    const item = await deleteMenuItem(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Menu item deleted successfully',
        data: item,
    });
});
