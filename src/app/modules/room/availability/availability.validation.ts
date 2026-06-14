import { z } from 'zod';
import { RoomAvailStatus } from './availability.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const dateSchema = z.coerce.date();

export const roomAvailabilityIdSchema = z.object({
    id: uuidSchema('Room availability id'),
});

const roomAvailabilityBodySchema = z.object({
    roomId: uuidSchema('Room id'),
    date: dateSchema,
    status: z.enum(RoomAvailStatus),
    priceOverride: z.number().min(0).nullable().optional(),
    reason: z.string().trim().max(500).nullable().optional(),
});

export const createRoomAvailabilitySchema = roomAvailabilityBodySchema;

export const updateRoomAvailabilitySchema = roomAvailabilityBodySchema.partial();

export const roomAvailabilityListQuerySchema = z.object({
    roomId: uuidSchema('Room id').optional(),
    status: z.enum(RoomAvailStatus).optional(),
});

export type CreateRoomAvailabilityBody = z.infer<typeof roomAvailabilityBodySchema>;
export type UpdateRoomAvailabilityBody = z.infer<typeof updateRoomAvailabilitySchema>;
export type RoomAvailabilityListQueryParams = z.infer<typeof roomAvailabilityListQuerySchema>;
