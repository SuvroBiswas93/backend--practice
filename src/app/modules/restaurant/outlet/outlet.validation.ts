import { z } from 'zod';

export const createOutletSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        isActive: z.boolean().optional(),
    }),
});

export const updateOutletSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        isActive: z.boolean().optional(),
    }),
});

export const outletIdParamsSchema = z.object({
    id: z.string().uuid('Invalid outlet ID format'),
});

export const toggleOutletStatusSchema = z.object({
    body: z.object({
        isActive: z.boolean({
            required_error: 'isActive is required',
            invalid_type_error: 'isActive must be a boolean',
        }),
    }),
});
