import { z } from 'zod';

export const createOrderSchema = z.object({
    body: z.object({
        tableId: z.uuid().nullable().optional(),
        roomId: z.uuid().nullable().optional(),
        orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'ROOM_SERVICE', 'DELIVERY']).optional(),
        items: z
            .array(
                z.object({
                    menuItemId: z.uuid(),
                    quantity: z.number().int().positive(),
                }),
            )
            .min(1, 'At least one item is required'),
    }),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum(['DRAFT', 'PLACED', 'IN_KITCHEN', 'READY', 'SERVED', 'CANCELLED', 'CLOSED']),
});

export const updateOrderItemStatusSchema = z.object({
    status: z.enum(['QUEUED', 'COOKING', 'READY', 'SERVED', 'VOIDED']),
});

export const orderIdParamsSchema = z.object({
    id: z.uuid(),
});

export type CreateOrderBody = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusBody = z.infer<typeof updateOrderStatusSchema>;
