import { createGallerySchema } from '../../../src/app/modules/event/gallery/gallery.validation';

describe('Gallery Module', () => {
    describe('createGallerySchema', () => {
        it('accepts valid gallery payload', () => {
            const result = createGallerySchema.safeParse({
                eventId: '11111111-1111-4111-8111-111111111111',
                imageUrl: 'https://example.com/image.jpg',
            });

            expect(result.success).toBe(true);
        });

        it('rejects missing eventId', () => {
            const result = createGallerySchema.safeParse({
                imageUrl: 'https://example.com/image.jpg',
            });

            expect(result.success).toBe(false);
        });

        it('rejects invalid image URL', () => {
            const result = createGallerySchema.safeParse({
                eventId: '11111111-1111-4111-8111-111111111111',
                imageUrl: 'not-a-url',
            });

            expect(result.success).toBe(false);
        });
    });
});
