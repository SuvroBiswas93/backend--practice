import { EventType } from '../../../src/app/modules/event/root/event.interface';
import { EventHallAvailabilityStatus, EventHallPriceType } from '../../../src/app/modules/event/event-hall/event-hall.interface';
import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallListQuerySchema,
    updateEventHallSchema,
} from '../../../src/app/modules/event/event-hall/event-hall.validation';

const hotelId = '11111111-1111-4111-8111-111111111111';

describe('event hall validation', () => {
    it('accepts a valid create payload and applies defaults', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [EventType.WEDDING, EventType.CONFERENCE],
            priceName: 'Full day package',
            priceType: EventHallPriceType.PER_DAY,
            pricing: {
                perDayPrice: 5000,
                currency: 'USD',
            },
            availabilityDate: '2026-06-10',
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.facilities).toEqual([]);
            expect(result.data.images).toEqual([]);
            expect(result.data.priceType).toBe(EventHallPriceType.PER_DAY);
            expect(result.data.availabilityDate).toEqual(new Date('2026-06-10'));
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
                amount: -1,
            },
        });

        expect(result.success).toBe(false);
    });

    it('accepts partial update data for required schema fields', () => {
        const result = updateEventHallSchema.safeParse({
            availabilityStatus: EventHallAvailabilityStatus.MAINTENANCE,
            priceName: 'Free community package',
            priceType: EventHallPriceType.FREE,
            availabilityDate: '2026-06-11',
        });

        expect(result.success).toBe(true);
    });

    it('rejects create payloads missing documented required pricing fields', () => {
        const result = createEventHallSchema.safeParse({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [EventType.WEDDING],
        });

        expect(result.success).toBe(false);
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
