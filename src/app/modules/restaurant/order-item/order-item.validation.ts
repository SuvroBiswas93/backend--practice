import { z } from 'zod';

export const orderItemIdSchema = z.object({
    id: z.string().uuid(),
});

export const createOrderItemSchema = z.object({
    orderId: z.string().uuid(),
    menuItemId: z.string().uuid(),
    quantity: z.number().int().positive(),
});

export const updateOrderItemSchema = z.object({
    menuItemId: z.string().uuid().optional(),
    quantity: z.number().int().positive().optional(),
    status: z.enum(['QUEUED', 'COOKING', 'READY', 'SERVED', 'VOIDED']).optional(),
});

export const orderItemListQuerySchema = z.object({
    orderId: z.string().uuid().optional(),
});

export type CreateOrderItemBody = z.infer<typeof createOrderItemSchema>;
export type UpdateOrderItemBody = z.infer<typeof updateOrderItemSchema>;
export type OrderItemListQueryParams = z.infer<typeof orderItemListQuerySchema>;
