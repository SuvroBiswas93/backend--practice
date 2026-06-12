import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const roomTypeIdSchema = z.object({
    id: uuidSchema('Room type id'),
});

const roomTypeBodySchema = z.object({
    hotelId: uuidSchema('Hotel id'),
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    sizeSqf: z.coerce.number().int().positive('Size must be greater than zero').nullable().optional(),
    pax: z.coerce.number().int().min(1, 'Pax must be at least 1').max(100),
});

export const createRoomTypeSchema = roomTypeBodySchema;

export const updateRoomTypeSchema = roomTypeBodySchema.omit({ hotelId: true }).partial();

export const roomTypeListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    search: z.string().trim().optional(),
});

export type CreateRoomTypeBody = z.infer<typeof createRoomTypeSchema>;
export type UpdateRoomTypeBody = z.infer<typeof updateRoomTypeSchema>;
export type RoomTypeListQueryParams = z.infer<typeof roomTypeListQuerySchema>;
