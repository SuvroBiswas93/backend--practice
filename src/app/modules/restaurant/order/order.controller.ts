import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { CreateOrderInput, UpdateOrderStatusInput } from './order.interface';
import { createOrder, getOrderById, getOrders, updateOrderStatus } from './order.service';

const getUserId = (req: Request): string => {
    return (req as any).user?.id || 'mock-user-123';
};

export const createOrderHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const userId = getUserId(req);
    const order = await createOrder(hotelId, userId, req.body as CreateOrderInput);

    return successResponse(res, {
        statusCode: 201,
        message: 'Order created successfully',
        data: order,
    });
});

export const getOrdersHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const orders = await getOrders(hotelId);

    return successResponse(res, {
        message: 'Orders fetched successfully',
        data: orders,
    });
});

export const getOrderByIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const order = await getOrderById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Order fetched successfully',
        data: order,
    });
});

export const updateOrderStatusHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId;
    if (!hotelId) throw new AppError(400, 'Hotel ID is required');

    const order = await updateOrderStatus(req.params.id as string, hotelId, req.body as UpdateOrderStatusInput);

    return successResponse(res, {
        message: 'Order status updated successfully',
        data: order,
    });
});
