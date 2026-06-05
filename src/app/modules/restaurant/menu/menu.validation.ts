import { z } from 'zod';
import { MenuItemAvailability } from './menu.interface.js';

export const createMenuCategorySchema = z.object({
    body: z.object({
        name: z.string().min(2),
        isActive: z.boolean().optional(),
    }),
});

export const createMenuItemSchema = z.object({
    body: z.object({
        categoryId: z.uuid(),
        name: z.string().min(2),
        price: z.number().positive(),
        imageUrl: z.string().url().optional().nullable(),
        availability: z.nativeEnum(MenuItemAvailability).optional(),
    }),
});

export const updateMenuItemSchema = z.object({
    body: z.object({
        categoryId: z.uuid().optional(),
        name: z.string().min(2).optional(),
        price: z.number().positive().optional(),
        imageUrl: z.string().url().optional().nullable(),
        availability: z.nativeEnum(MenuItemAvailability).optional(),
    }),
});

export const itemIdParamsSchema = z.object({
    id: z.uuid(),
});

export const updateMenuCategorySchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        isActive: z.boolean().optional(),
    }),
});

export const categoryIdParamsSchema = z.object({
    id: z.uuid(),
});

