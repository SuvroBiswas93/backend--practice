import { z } from 'zod';

export const createRoomTypeSchema = z.object({
    name: z.string().min(2).max(100),
    sizeSqf: z.number().int().positive().optional(),
    pax: z.number().int().min(1).max(100),
});

export const updateRoomTypeSchema = createRoomTypeSchema.partial();

export const roomTypeIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room type ID format'),
});
