import { asyncHandler } from '@/app/utils/asyncHandler';
import { successResponse } from '@/app/utils/successResponse';
import { AppError } from '@utils';
import type { Request, Response } from 'express';
import type { CreateOrderInput, UpdateOrderStatusInput, UpdateOrderItemStatusInput } from './order.interface';
import { createOrder, deleteOrder, getOrderById, getOrders, updateOrderItemStatus, updateOrderStatus } from './order.service';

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
    const hotelId = req.contextHotelId ?? null;

    const orders = await getOrders(hotelId);

    return successResponse(res, {
        message: 'Orders fetched successfully',
        data: orders,
    });
});

export const getOrderByIdHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const order = await getOrderById(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Order fetched successfully',
        data: order,
    });
});

export const updateOrderItemStatusHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const item = await updateOrderItemStatus(req.params.itemId as string, hotelId, req.body as UpdateOrderItemStatusInput);

    return successResponse(res, {
        message: 'Order item status updated successfully',
        data: item,
    });
});

export const deleteOrderHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    await deleteOrder(req.params.id as string, hotelId);

    return successResponse(res, {
        message: 'Order deleted successfully',
    });
});

export const updateOrderStatusHandler = asyncHandler(async (req: Request, res: Response) => {
    const hotelId = req.contextHotelId ?? null;

    const order = await updateOrderStatus(req.params.id as string, hotelId, req.body as UpdateOrderStatusInput);

    return successResponse(res, {
        message: 'Order status updated successfully',
        data: order,
    });
});
