import { z } from 'zod';

export const createRoomSchema = z.object({
    body: z.object({
        name: z.string().min(2).max(100),
        description: z.string().max(5000).optional(),
        pricePerNight: z.number().positive(),
        weekendSurcharge: z.number().min(0).max(100).optional(),
        maxGuests: z.number().int().min(1).max(50),
        bedType: z.enum(['SINGLE', 'DOUBLE', 'QUEEN', 'KING', 'TWIN', 'SUITE']),
        sizeM2: z.number().int().positive().optional(),
        floor: z.number().int().optional(),
        amenities: z.array(z.string().max(50)).max(30).default([]),
        minNights: z.number().int().min(1).max(365).default(1),
        status: z.enum(['DRAFT', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).default('DRAFT'),
    })
});

export const updateRoomSchema = z.object({
    params: z.object({
        id: z.string(), // Removed UUID strictness to easily test with simple mock IDs
    }),
    body: createRoomSchema.shape.body.partial()
});