import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const amenityIdSchema = z.object({
    id: uuidSchema('Room type id'),
    amenityId: uuidSchema('Amenity id'),
});

export const amenityQuerySchema = z.object({
    hotelId: uuidSchema('Hotel id').optional(),
    search: z.string().trim().optional(),
});

export const amenityGetSchema = z.object({
    amenityId: uuidSchema('Amenity id'),
});

export const updateAmenitySchema = z.object({
    name: z.string().trim().min(1).optional(),
    icon: z.string().trim().optional(),
    description: z.string().trim().optional(),
    category: z.string().trim().optional(),
});
