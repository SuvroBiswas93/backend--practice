import { EventType } from '../../../src/app/modules/event/event.interface';
import { EventHallAvailabilityStatus } from '../../../src/app/modules/event-hall/event-hall.interface';
import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallListQuerySchema,
    updateEventHallSchema,
} from '../../../src/app/modules/event-hall/event-hall.validation';

const hotelId = '11111111-1111-4111-8111-111111111111';

describe('event hall validation', () => {
    it('accepts a valid create payload and applies defaults', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE],
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.facilities).toEqual([]);
            expect(result.data.images).toEqual([]);
        }
    });

    it('rejects a hall without supported event types', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [],
        });

        expect(result.success).toBe(false);
    });

    it('rejects invalid pricing values', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [EventType.WEDDING],
            pricing: {
                basePrice: -1,
            },
        });

        expect(result.success).toBe(false);
    });

    it('accepts partial update data', () => {
        const result = updateEventHallSchema.safeParse({
            availabilityStatus: EventHallAvailabilityStatus.MAINTENANCE,
        });

        expect(result.success).toBe(true);
    });

    it('validates list query filters', () => {
        const result = eventHallListQuerySchema.safeParse({
            hotelId,
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
            eventType: EventType.CORPORATE,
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
});
