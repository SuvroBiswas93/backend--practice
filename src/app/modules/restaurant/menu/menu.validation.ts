import { z } from 'zod';
import { MenuItemAvailability } from './menu.interface.js';

export const createMenuCategorySchema = z.object({
    body: z.object({
        name: z.string().min(2),
        sortOrder: z.number().optional(),
        isActive: z.boolean().optional(),
    }),
    params: z.object({
        outletId: z.string().uuid(),
    }),
});

export const getMenuCategoriesParamsSchema = z.object({
    outletId: z.string().uuid(),
});

export const createMenuItemSchema = z.object({
    body: z.object({
        categoryId: z.string().uuid(),
        name: z.string().min(2),
        sku: z.string().optional().nullable(),
        price: z.number().positive(),
        imageUrl: z.string().url().optional().nullable(),
        availability: z.nativeEnum(MenuItemAvailability).optional(),
        taxProfileId: z.string().uuid().optional().nullable(),
    }),
});

export const updateMenuItemSchema = z.object({
    body: z.object({
        categoryId: z.string().uuid().optional(),
        name: z.string().min(2).optional(),
        sku: z.string().optional().nullable(),
        price: z.number().positive().optional(),
        imageUrl: z.string().url().optional().nullable(),
        availability: z.nativeEnum(MenuItemAvailability).optional(),
        taxProfileId: z.string().uuid().optional().nullable(),
    }),
});

export const itemIdParamsSchema = z.object({
    id: z.string().uuid(),
});
