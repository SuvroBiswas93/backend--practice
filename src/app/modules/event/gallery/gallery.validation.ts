import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);
const imageUrlSchema = z.string().trim().url('Image URL must be a valid URL');

export const galleryIdSchema = z.object({
    id: uuidSchema('Gallery id'),
});

export const createGallerySchema = z.object({
    eventId: uuidSchema('Event id'),
    imageUrl: imageUrlSchema,
});

export const updateGallerySchema = createGallerySchema.partial();

export const galleryListQuerySchema = z.object({
    eventId: uuidSchema('Event id').optional(),
});

export type CreateGalleryBody = z.infer<typeof createGallerySchema>;
export type UpdateGalleryBody = z.infer<typeof updateGallerySchema>;
export type GalleryListQueryParams = z.infer<typeof galleryListQuerySchema>;
