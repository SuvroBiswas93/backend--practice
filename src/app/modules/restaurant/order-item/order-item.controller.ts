import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import { orderItemService } from './order-item.service';
import type { CreateOrderItemBody, OrderItemListQueryParams, UpdateOrderItemBody } from './order-item.validation';
import { asyncHandler } from '@/app/utils/asyncHandler';

export const createOrderItem = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const item = await orderItemService.createOrderItem(hotelId, req.body as CreateOrderItemBody);

    return successResponse(res, {
        statusCode: 201,
        message: 'Order item created successfully',
        data: item,
    });
});

export const getOrderItems = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const items = await orderItemService.getOrderItems(hotelId, req.query as OrderItemListQueryParams);

    return successResponse(res, {
        message: 'Order items fetched successfully',
        data: items,
    });
});

export const getOrderItemById = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const item = await orderItemService.getOrderItemById(req.params.id as string, hotelId);

    if (!item) {
        throw new AppError(404, 'Order item not found');
    }

    return successResponse(res, {
        message: 'Order item fetched successfully',
        data: item,
    });
});

export const updateOrderItem = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const item = await orderItemService.updateOrderItem(req.params.id as string, hotelId, req.body as UpdateOrderItemBody);

    return successResponse(res, {
        message: 'Order item updated successfully',
        data: item,
    });
});

export const deleteOrderItem = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    await orderItemService.deleteOrderItem(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Order item deleted successfully',
    });
});
