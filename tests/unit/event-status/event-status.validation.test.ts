import { createEventStatusSchema, eventStatusListQuerySchema, updateEventStatusSchema } from '../../../src/app/modules/event/event-status/event-status.validation';

describe('event status validation', () => {
    describe('createEventStatusSchema', () => {
        it('accepts a valid create payload', () => {
            const result = createEventStatusSchema.safeParse({
                name: 'DRAFT',
            });

            expect(result.success).toBe(true);
        });

        it('rejects empty name', () => {
            const result = createEventStatusSchema.safeParse({
                name: '',
            });

            expect(result.success).toBe(false);
        });

        it('rejects missing name', () => {
            const result = createEventStatusSchema.safeParse({});

            expect(result.success).toBe(false);
        });

        it('rejects name exceeding 100 characters', () => {
            const result = createEventStatusSchema.safeParse({
                name: 'A'.repeat(101),
            });

            expect(result.success).toBe(false);
        });

        it('accepts name with exactly 100 characters', () => {
            const result = createEventStatusSchema.safeParse({
                name: 'A'.repeat(100),
            });

            expect(result.success).toBe(true);
        });

        it('trims whitespace from name', () => {
            const result = createEventStatusSchema.safeParse({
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
