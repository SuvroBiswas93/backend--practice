import { z } from 'zod';
import { MenuItemAvailability } from './menu-item.interface.js';

export const createMenuItemSchema = z.object({
    categoryId: z.uuid(),
    name: z.string().min(2),
    price: z.coerce.number().positive(),
    imageUrl: z.string().url().optional().nullable(),
    availability: z.nativeEnum(MenuItemAvailability).optional(),
    hotelId: z.string().uuid().optional(),
});

export const updateMenuItemSchema = z.object({
    categoryId: z.uuid().optional(),
    name: z.string().min(2).optional(),
    price: z.coerce.number().positive().optional(),
    imageUrl: z.string().url().optional().nullable(),
    availability: z.nativeEnum(MenuItemAvailability).optional(),
    hotelId: z.string().uuid().optional(),
});

export const itemIdParamsSchema = z.object({
    id: z.uuid(),
});
