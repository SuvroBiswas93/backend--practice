import { z } from 'zod';

// Validates the request body for creating a room
export const createRoomSchema = z.object({
    name: z.string().min(2).max(100),
    description: z.string().max(5000).optional(),
    shortDescription: z.string().max(300).optional(),
    pricePerNight: z.number().positive(),
    cleaningFee: z.number().min(0).optional(),
    serviceFee: z.number().min(0).optional(),
    maxGuests: z.number().int().min(1).max(50),
    maxAdults: z.number().int().min(1).max(50),
    maxChildren: z.number().int().min(0).max(50),
    sizeSqm: z.number().int().positive().optional(),
    bedType: z.enum(['SINGLE', 'DOUBLE', 'QUEEN', 'KING', 'TWIN', 'FAMILY', 'SUITE']).optional(),
    bedCount: z.number().int().min(1).max(10).default(1),
    amenities: z.array(z.string().max(50)).max(30).default([]),
    photos: z.array(z.string().url()).max(30).default([]),
    minStay: z.number().int().min(1).max(365).default(1),
    maxStay: z.number().int().min(1).max(365).default(30),
    checkInTime: z.string().optional(),
    checkOutTime: z.string().optional(),
    status: z.enum([ 'ACTIVE', 'INACTIVE']).default('ACTIVE'),
});

// Validates the request body for updating a room (all fields optional)
export const updateRoomSchema = createRoomSchema.partial();

// Validates the room ID route parameter
export const roomIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room ID format'),
});

// Validates the request body for toggling room status
export const toggleRoomStatusSchema = z.object({
    status: z.enum(['ACTIVE', 'INACTIVE']),
});
