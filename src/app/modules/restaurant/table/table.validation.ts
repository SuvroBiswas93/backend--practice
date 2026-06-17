import { z } from 'zod';
import { TableStatus } from './table.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const createTableSchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    tableNumber: z.string().min(1),
    capacity: z.number().int().positive(),
});

export const updateTableSchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    tableNumber: z.string().min(1).optional(),
    capacity: z.number().int().positive().optional(),
    status: z.nativeEnum(TableStatus).optional(),
});

export const tableIdParamsSchema = z.object({
    id: z.uuid(),
});
