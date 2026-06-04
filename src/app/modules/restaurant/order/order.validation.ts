import { z } from 'zod';

export const createOrderSchema = z.object({
    outletId: z.string().uuid(),
    tableId: z.string().uuid().nullable().optional(),
    roomId: z.string().uuid().nullable().optional(),
    orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'ROOM_SERVICE', 'DELIVERY']).optional(),
    notes: z.string().nullable().optional(),
    items: z
        .array(
            z.object({
                menuItemId: z.string().uuid(),
                quantity: z.number().int().positive(),
                notes: z.string().nullable().optional(),
            }),
        )
        .min(1, 'At least one item is required'),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum(['DRAFT', 'PLACED', 'IN_KITCHEN', 'READY', 'SERVED', 'CANCELLED', 'CLOSED']),
});

export const updateOrderItemStatusSchema = z.object({
    status: z.enum(['QUEUED', 'COOKING', 'READY', 'SERVED', 'VOIDED']),
});

export const updateKitchenTicketStatusSchema = z.object({
    status: z.enum(['PENDING', 'COOKING', 'READY', 'SERVED']),
    assignedChefUserId: z.string().uuid().nullable().optional(),
});

export const orderIdParamsSchema = z.object({
    id: z.string().uuid(),
});

export const outletIdParamsSchema = z.object({
    outletId: z.string().uuid(),
});

export type CreateOrderBody = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusBody = z.infer<typeof updateOrderStatusSchema>;
