import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const amenityIdSchema = z.object({
    id: uuidSchema('Amenity id'),
    roomTypeId: uuidSchema('Room type id'),
});

export const amenityQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    search: z.string().trim().optional(),
});
