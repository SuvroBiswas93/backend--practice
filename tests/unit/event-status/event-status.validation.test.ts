import { createEventStatusSchema, eventStatusListQuerySchema, updateEventStatusSchema } from '../../../src/app/modules/event/event-status/event-status.validation';

const hotelId = '11111111-1111-4111-8111-111111111111';

describe('event status validation', () => {
    describe('createEventStatusSchema', () => {
        it('accepts a valid create payload', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
                name: 'DRAFT',
            });

            expect(result.success).toBe(true);
        });

        it('rejects empty name', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
                name: '',
            });

            expect(result.success).toBe(false);
        });

        it('rejects missing name', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
            });

            expect(result.success).toBe(false);
        });

        it('rejects name exceeding 100 characters', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
                name: 'A'.repeat(101),
            });

            expect(result.success).toBe(false);
        });

        it('accepts name with exactly 100 characters', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
                name: 'A'.repeat(100),
            });

            expect(result.success).toBe(true);
        });

        it('trims whitespace from name', () => {
            const result = createEventStatusSchema.safeParse({
                hotelId,
                name: '  DRAFT  ',
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.name).toBe('DRAFT');
            }
        });
    });

    describe('updateEventStatusSchema', () => {
        it('accepts a valid update payload', () => {
            const result = updateEventStatusSchema.safeParse({
                name: 'PENDING_APPROVAL',
            });

            expect(result.success).toBe(true);
        });

        it('accepts empty update body', () => {
            const result = updateEventStatusSchema.safeParse({});

            expect(result.success).toBe(true);
        });

        it('rejects empty name in update', () => {
            const result = updateEventStatusSchema.safeParse({
                name: '',
            });

            expect(result.success).toBe(false);
        });
    });

    describe('eventStatusListQuerySchema', () => {
        it('accepts valid query params', () => {
            const result = eventStatusListQuerySchema.safeParse({
                search: 'DRAFT',
            });

            expect(result.success).toBe(true);
        });

        it('accepts empty query', () => {
            const result = eventStatusListQuerySchema.safeParse({});

            expect(result.success).toBe(true);
        });

        it('trims whitespace from search', () => {
            const result = eventStatusListQuerySchema.safeParse({
                search: '  DRAFT  ',
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.search).toBe('DRAFT');
            }
        });
    });
});
