import { createEventTypeSchema, eventTypeListQuerySchema, updateEventTypeSchema } from '../../../src/app/modules/event/event-type/event-type.validation';

describe('event type validation', () => {
    describe('createEventTypeSchema', () => {
        it('accepts a valid create payload', () => {
            const result = createEventTypeSchema.safeParse({
                name: 'WEDDING',
            });

            expect(result.success).toBe(true);
        });

        it('rejects empty name', () => {
            const result = createEventTypeSchema.safeParse({
                name: '',
            });

            expect(result.success).toBe(false);
        });

        it('rejects missing name', () => {
            const result = createEventTypeSchema.safeParse({});

            expect(result.success).toBe(false);
        });

        it('rejects name exceeding 100 characters', () => {
            const result = createEventTypeSchema.safeParse({
                name: 'A'.repeat(101),
            });

            expect(result.success).toBe(false);
        });

        it('accepts name with exactly 100 characters', () => {
            const result = createEventTypeSchema.safeParse({
                name: 'A'.repeat(100),
            });

            expect(result.success).toBe(true);
        });

        it('trims whitespace from name', () => {
            const result = createEventTypeSchema.safeParse({
                name: '  WEDDING  ',
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.name).toBe('WEDDING');
            }
        });
    });

    describe('updateEventTypeSchema', () => {
        it('accepts a valid update payload', () => {
            const result = updateEventTypeSchema.safeParse({
                name: 'CORPORATE',
            });

            expect(result.success).toBe(true);
        });

        it('accepts empty update body', () => {
            const result = updateEventTypeSchema.safeParse({});

            expect(result.success).toBe(true);
        });

        it('rejects empty name in update', () => {
            const result = updateEventTypeSchema.safeParse({
                name: '',
            });

            expect(result.success).toBe(false);
        });
    });

    describe('eventTypeListQuerySchema', () => {
        it('accepts valid query params', () => {
            const result = eventTypeListQuerySchema.safeParse({
                search: 'WEDDING',
            });

            expect(result.success).toBe(true);
        });

        it('accepts empty query', () => {
            const result = eventTypeListQuerySchema.safeParse({});

            expect(result.success).toBe(true);
        });

        it('trims whitespace from search', () => {
            const result = eventTypeListQuerySchema.safeParse({
                search: '  WEDDING  ',
            });

            expect(result.success).toBe(true);

            if (result.success) {
                expect(result.data.search).toBe('WEDDING');
            }
        });
    });
});
