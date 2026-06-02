import { z } from 'zod';
import { TableStatus } from './table.interface.js';

export const createTableSchema = z.object({
    body: z.object({
        outletId: z.string().uuid(),
        tableNumber: z.string().min(1),
        capacity: z.number().int().positive(),
        floor: z.string().optional().nullable(),
    }),
});

export const updateTableSchema = z.object({
    body: z.object({
        tableNumber: z.string().min(1).optional(),
        capacity: z.number().int().positive().optional(),
        status: z.nativeEnum(TableStatus).optional(),
        floor: z.string().optional().nullable(),
    }),
});

export const tableIdParamsSchema = z.object({
    id: z.string().uuid(),
});
