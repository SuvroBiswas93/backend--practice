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

export const amenityIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room type ID format'),
    amenityId: z.string().uuid('Invalid amenity ID format'),
});

export const createRoomSchema = z.object({
    roomTypeId: z.string().uuid('Invalid room type ID format'),
    number: z.string().min(1).max(20),
    floor: z.number().int().min(0).max(999),
});

export const updateRoomSchema = createRoomSchema.partial();

export const roomIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room ID format'),
});

export const imageIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room ID format'),
    imageId: z.string().uuid('Invalid image ID format'),
});
