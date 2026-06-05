import { generateSlug } from '@utils';

describe('generateSlug', () => {
    it('should generate a valid slug for a given text', () => {
        const text = 'Deluxe Room 101';
        const expectedSlug = 'deluxe-room-101';
        const slug = generateSlug(text);
        expect(slug).toBe(expectedSlug);
    });

    it('should generate a valid slug for a given text', () => {
        const text = 'Deluxe Room 101';
        const expectedSlug = 'deluxe-room-101';
        const slug = generateSlug(text);
        expect(slug).toBe(expectedSlug);
    });
});
