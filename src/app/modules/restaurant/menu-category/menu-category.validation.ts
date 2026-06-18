import { z } from 'zod';

export const createMenuCategorySchema = z.object({
    name: z.string().min(2),
    isActive: z.boolean().optional(),
    hotelId: z.string().uuid(),
});

export const updateMenuCategorySchema = z.object({
    name: z.string().min(2).optional(),
    isActive: z.boolean().optional(),
    hotelId: z.string().uuid().optional(),
});

export const categoryIdParamsSchema = z.object({
    id: z.uuid(),
});
