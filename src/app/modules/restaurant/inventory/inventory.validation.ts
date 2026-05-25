import { z } from 'zod';

export const createIngredientSchema = z.object({
    outletId: z.string().uuid(),
    name: z.string().min(2),
    unit: z.string().min(1),
});

export const createStockLocationSchema = z.object({
    outletId: z.string().uuid(),
    name: z.string().min(2),
});

export const createSupplierSchema = z.object({
    outletId: z.string().uuid(),
    name: z.string().min(2),
    contact: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    email: z.string().email().nullable().optional(),
    address: z.string().nullable().optional(),
});

export const updateSupplierSchema = z.object({
    name: z.string().min(2).optional(),
    contact: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    email: z.string().email().nullable().optional(),
    address: z.string().nullable().optional(),
});

export const createPurchaseSchema = z.object({
    outletId: z.string().uuid(),
    supplierId: z.string().uuid(),
    purchaseDate: z.string().datetime(),
    items: z
        .array(
            z.object({
                ingredientId: z.string().uuid(),
                quantity: z.number().positive(),
                unitPrice: z.number().positive(),
            }),
        )
        .min(1),
});

export const outletIdParamsSchema = z.object({
    outletId: z.string().uuid(),
});

export const idParamsSchema = z.object({
    id: z.string().uuid(),
});

export type CreateIngredientBody = z.infer<typeof createIngredientSchema>;
export type CreateSupplierBody = z.infer<typeof createSupplierSchema>;
export type CreatePurchaseBody = z.infer<typeof createPurchaseSchema>;
