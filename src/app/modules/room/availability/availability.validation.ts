import { z } from 'zod';
import { RoomAvailStatus } from './availability.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const dateSchema = z.coerce.date();

export const roomAvailabilityIdSchema = z.object({
    id: uuidSchema('Room availability id'),
});

const createRoomAvailabilityBodySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    roomId: uuidSchema('Room id'),
    date: dateSchema,
    status: z.enum(RoomAvailStatus),
    priceOverride: z.number().min(0).nullable().optional(),
    reason: z.string().trim().max(500).nullable().optional(),
});

const updateRoomAvailabilityBodySchema = z.object({
    roomId: uuidSchema('Room id').optional(),
    date: dateSchema.optional(),
    status: z.enum(RoomAvailStatus).optional(),
    priceOverride: z.number().min(0).nullable().optional(),
    reason: z.string().trim().max(500).nullable().optional(),
});

export const createRoomAvailabilitySchema = createRoomAvailabilityBodySchema;

export const updateRoomAvailabilitySchema = updateRoomAvailabilityBodySchema;

export const roomAvailabilityListQuerySchema = z.object({
    roomId: uuidSchema('Room id').optional(),
    status: z.enum(RoomAvailStatus).optional(),
});

export type CreateRoomAvailabilityBody = z.infer<typeof createRoomAvailabilityBodySchema>;
export type UpdateRoomAvailabilityBody = z.infer<typeof updateRoomAvailabilityBodySchema>;
export type RoomAvailabilityListQueryParams = z.infer<typeof roomAvailabilityListQuerySchema>;
