import { z } from 'zod';

export const imageIdParamsSchema = z.object({
    id: z.string().uuid('Invalid room ID format'),
    imageId: z.string().uuid('Invalid image ID format'),
});
