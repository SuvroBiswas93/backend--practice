import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallListQuerySchema,
    updateEventHallSchema,
} from '../../../src/app/modules/event/event-hall/event-hall.validation';

const hotelId = '11111111-1111-4111-8111-111111111111';

describe('event hall validation', () => {
    it('accepts a valid create payload', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.hotelId).toBe(hotelId);
            expect(result.data.name).toBe('Grand Ballroom');
            expect(result.data.capacity).toBe(500);
        }
    });

    it('accepts create payload without optional capacity', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
        });

        expect(result.success).toBe(true);
        expect(result.data?.capacity).toBeUndefined();
    });

    it('rejects missing hotelId', () => {
        const result = createEventHallSchema.safeParse({
            name: 'Grand Ballroom',
        });

        expect(result.success).toBe(false);
    });

    it('rejects missing name', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
        });

        expect(result.success).toBe(false);
    });

    it('rejects name less than 3 characters', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'AB',
        });

        expect(result.success).toBe(false);
    });

    it('rejects negative capacity', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: -1,
        });

        expect(result.success).toBe(false);
    });

    it('accepts partial update data', () => {
        const result = updateEventHallSchema.safeParse({
            name: 'Updated Ballroom',
            capacity: 600,
        });

        expect(result.success).toBe(true);
    });

    it('accepts empty update body', () => {
        const result = updateEventHallSchema.safeParse({});

        expect(result.success).toBe(true);
    });

    it('validates list query filters', () => {
        const result = eventHallListQuerySchema.safeParse({
            hotelId,
            availabilityStatus: 'AVAILABLE',
        });

        expect(result.success).toBe(true);
    });

    it('requires availability end date after start date', () => {
        const result = eventHallAvailabilityQuerySchema.safeParse({
            startDate: '2026-06-10T23:00:00.000Z',
            endDate: '2026-06-10T18:00:00.000Z',
        });

        expect(result.success).toBe(false);
    });

    it('accepts valid availability query', () => {
        const result = eventHallAvailabilityQuerySchema.safeParse({
            startDate: '2026-06-10T18:00:00.000Z',
            endDate: '2026-06-10T23:00:00.000Z',
        });

        expect(result.success).toBe(true);
    });
});
