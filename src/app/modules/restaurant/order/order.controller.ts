import { successResponse } from '@/app/utils/successResponse';
import { errorResponse } from '@utils';
import type { Request, Response } from 'express';
import type { CreateOrderInput, UpdateKitchenTicketStatusInput, UpdateOrderItemStatusInput, UpdateOrderStatusInput } from './order.interface';
import { createOrder, getOrderById, getOrders, updateOrderItemStatus, updateOrderStatus } from './order.service';

const getUserId = (req: Request): string => {
    return (req as any).user?.id || 'mock-user-123';
};

export const createOrderHandler = async (req: Request, res: Response) => {
    try {
        const userId = getUserId(req);
        const order = await createOrder(userId, req.body as CreateOrderInput);

        return successResponse(res, {
            statusCode: 201,
            message: 'Order created successfully',
            data: order,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getOrdersHandler = async (req: Request, res: Response) => {
    try {
        const orders = await getOrders();

        return successResponse(res, {
            message: 'Orders fetched successfully',
            data: orders,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const getOrderByIdHandler = async (req: Request, res: Response) => {
    try {
        const order = await getOrderById(req.params.id as string);

        if (!order) {
            return errorResponse({ res, statusCode: 404, message: 'Order not found' });
        }

        return successResponse(res, {
            message: 'Order fetched successfully',
            data: order,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateOrderStatusHandler = async (req: Request, res: Response) => {
    try {
        const order = await updateOrderStatus(req.params.id as string, req.body as UpdateOrderStatusInput);

        return successResponse(res, {
            message: 'Order status updated successfully',
            data: order,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};

export const updateOrderItemStatusHandler = async (req: Request, res: Response) => {
    try {
        const item = await updateOrderItemStatus(req.params.id as string, req.body as UpdateOrderItemStatusInput);

        return successResponse(res, {
            message: 'Order item status updated successfully',
            data: item,
        });
    } catch (error: any) {
        return errorResponse({ res, message: error.message });
    }
};
