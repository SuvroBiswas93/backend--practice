import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const currencyIdSchema = z.object({
    id: z.string().trim().uuid('Currency id must be a valid UUID'),
});

export const currencyListQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(10),
    search: z.string().trim().max(100).optional(),
});

export const createCurrencySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    currencyType: z.string().trim().min(1, 'Currency type is required').max(50, 'Currency type too long'),
    currency: z.string().trim().min(1, 'Currency is required').max(10, 'Currency too long'),
});

export const updateCurrencySchema = z.object({
    currencyType: z.string().trim().min(1, 'Currency type is required').max(50, 'Currency type too long').optional(),
    currency: z.string().trim().min(1, 'Currency is required').max(10, 'Currency too long').optional(),
});

export type CreateCurrencyBody = z.infer<typeof createCurrencySchema>;
export type UpdateCurrencyBody = z.infer<typeof updateCurrencySchema>;
export type CurrencyListQueryParams = z.infer<typeof currencyListQuerySchema>;
