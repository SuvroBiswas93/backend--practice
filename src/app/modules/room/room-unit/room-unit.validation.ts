import { z } from 'zod';

export const createRoomSchema = z.object({
    number: z.string().min(1).max(20),
    floor: z.number().int().min(0).max(999),
});

export const updateRoomSchema = createRoomSchema.partial();

export const roomIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room ID format'),
});
