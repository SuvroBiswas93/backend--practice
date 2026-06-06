import { createEventSchema, updateEventSchema, eventListQuerySchema, eventIdSchema, eventSlugSchema } from '../../../src/app/modules/event/root/event.validation';

const validPayload = {
    hotelId: '11111111-1111-4111-8111-111111111111',
    title: 'Luxury Wedding Night',
    typeId: '22222222-2222-4222-8222-222222222222',
    startDate: '2026-06-10T18:00:00.000Z',
    endDate: '2026-06-10T23:00:00.000Z',
    capacity: 300,
    ticketPrice: 150,
};

describe('event validation', () => {
    describe('createEventSchema', () => {
        it('accepts a valid payload', () => {
            const result = createEventSchema.safeParse(validPayload);
            expect(result.success).toBe(true);
        });

        it('rejects missing hotelId', () => {
            const { hotelId, ...rest } = validPayload;
            const result = createEventSchema.safeParse(rest);
            expect(result.success).toBe(false);
        });

        it('rejects missing title', () => {
            const { title, ...rest } = validPayload;
            const result = createEventSchema.safeParse(rest);
            expect(result.success).toBe(false);
        });

        it('rejects title less than 3 characters', () => {
            const result = createEventSchema.safeParse({ ...validPayload, title: 'AB' });
            expect(result.success).toBe(false);
        });

        it('rejects missing typeId', () => {
            const { typeId, ...rest } = validPayload;
            const result = createEventSchema.safeParse(rest);
            expect(result.success).toBe(false);
        });

        it('rejects endDate before startDate', () => {
            const result = createEventSchema.safeParse({
                ...validPayload,
                startDate: '2026-06-10T23:00:00.000Z',
                endDate: '2026-06-10T18:00:00.000Z',
            });
            expect(result.success).toBe(false);
        });

        it('rejects negative capacity', () => {
            const result = createEventSchema.safeParse({ ...validPayload, capacity: -1 });
            expect(result.success).toBe(false);
        });

        it('accepts optional fields', () => {
            const result = createEventSchema.safeParse({
                ...validPayload,
                hallId: '33333333-3333-4333-8333-333333333333',
                statusId: '44444444-4444-4444-8444-444444444444',
                description: 'A premium wedding event',
                thumbnail: 'https://example.com/thumb.jpg',
                gallery: ['https://example.com/img1.jpg'],
                organizerId: '55555555-5555-4555-8555-555555555555',
            });
            expect(result.success).toBe(true);
        });

        it('accepts nullable optional fields as null', () => {
            const result = createEventSchema.safeParse({
                ...validPayload,
                hallId: null,
                description: null,
                thumbnail: null,
                organizerId: null,
            });
            expect(result.success).toBe(true);
        });
    });

    describe('updateEventSchema', () => {
        it('accepts a valid partial payload', () => {
            const result = updateEventSchema.safeParse({ title: 'Updated Title' });
            expect(result.success).toBe(true);
        });

        it('accepts empty body', () => {
            const result = updateEventSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('strips hotelId from update payload', () => {
            const result = updateEventSchema.safeParse({ hotelId: '11111111-1111-4111-8111-111111111111' });
            expect(result.success).toBe(true);
            if (result.success) {
                expect((result.data as any).hotelId).toBeUndefined();
            }
        });

        it('rejects endDate before startDate when both provided', () => {
            const result = updateEventSchema.safeParse({
                startDate: '2026-06-10T23:00:00.000Z',
                endDate: '2026-06-10T18:00:00.000Z',
            });
            expect(result.success).toBe(false);
        });
    });

    describe('eventListQuerySchema', () => {
        it('accepts valid query params', () => {
            const result = eventListQuerySchema.safeParse({
                hotelId: '11111111-1111-4111-8111-111111111111',
                typeId: '22222222-2222-4222-8222-222222222222',
                live: 'true',
            });
            expect(result.success).toBe(true);
        });

        it('accepts empty query', () => {
            const result = eventListQuerySchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('transforms live string to boolean', () => {
            const result = eventListQuerySchema.safeParse({ live: 'true' });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.live).toBe(true);
            }
        });
    });

    describe('eventIdSchema', () => {
        it('accepts valid uuid', () => {
            const result = eventIdSchema.safeParse({ id: '11111111-1111-4111-8111-111111111111' });
            expect(result.success).toBe(true);
        });

        it('rejects invalid uuid', () => {
            const result = eventIdSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });
    });

    describe('eventSlugSchema', () => {
        it('accepts valid slug', () => {
            const result = eventSlugSchema.safeParse({ slug: 'luxury-wedding-night' });
            expect(result.success).toBe(true);
        });

        it('rejects empty slug', () => {
            const result = eventSlugSchema.safeParse({ slug: '' });
            expect(result.success).toBe(false);
        });
    });
});
