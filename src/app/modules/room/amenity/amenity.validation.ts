import { z } from 'zod';

export const amenityIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room type ID format'),
    amenityId: z.string().uuid('Invalid amenity ID format'),
});
