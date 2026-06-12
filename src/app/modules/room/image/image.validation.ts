import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const imageIdSchema = z.object({
    id: uuidSchema('Room id'),
    imageId: uuidSchema('Image id'),
});

export const roomIdSchema = z.object({
    id: uuidSchema('Room id'),
});
