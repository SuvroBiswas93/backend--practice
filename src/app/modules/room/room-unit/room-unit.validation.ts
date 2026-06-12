import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const roomUnitIdSchema = z.object({
    id: uuidSchema('Room id'),
});

export const roomTypeIdSchema = z.object({
    id: uuidSchema('Room type id'),
});

const roomUnitBodySchema = z.object({
    roomTypeId: uuidSchema('Room type id'),
    number: z.string().trim().min(1, 'Room number is required').max(20),
    floor: z.coerce.number().int().min(0, 'Floor must be at least 0').max(999),
});

export const createRoomUnitSchema = roomUnitBodySchema;

export const updateRoomUnitSchema = roomUnitBodySchema.omit({ roomTypeId: true }).partial();

export const roomUnitListQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    roomTypeId: uuidSchema('Room type id').optional(),
    floor: z.coerce.number().int().optional(),
});

export type CreateRoomUnitBody = z.infer<typeof createRoomUnitSchema>;
export type UpdateRoomUnitBody = z.infer<typeof updateRoomUnitSchema>;
export type RoomUnitListQueryParams = z.infer<typeof roomUnitListQuerySchema>;
