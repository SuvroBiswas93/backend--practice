const mockPrisma = {
    hotel: {
        findUnique: jest.fn(),
    },
    eventHall: {
        create: jest.fn(),
        delete: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    event: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

const { EventType } = require('../../../src/app/modules/event/event.interface');
const { EventHallAvailabilityStatus, EventHallPriceType } = require('../../../src/app/modules/event-hall/event-hall.interface');
const { eventHallService } = require('../../../src/app/modules/event-hall/event-hall.service');

const hotelId = '11111111-1111-4111-8111-111111111111';
const hallId = '22222222-2222-4222-8222-222222222222';

describe('event hall service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('creates an event hall with a generated slug and defaults', async () => {
        mockPrisma.hotel.findUnique.mockResolvedValue({ id: hotelId });
        mockPrisma.eventHall.findUnique.mockResolvedValue(null);
        mockPrisma.eventHall.create.mockImplementation(async ({ data }) => ({ id: hallId, ...data }));

        const hall = await eventHallService.createEventHall({
            hotelId,
            name: 'Grand Ballroom',
            capacity: 500,
            supportedEventTypes: [EventType.WEDDING],
            priceName: 'Full day package',
            priceType: EventHallPriceType.PER_DAY,
            pricing: { perDayPrice: 5000, currency: 'USD' },
            availabilityDate: new Date('2026-06-10T00:00:00.000Z'),
        });

        expect(hall).toMatchObject({
            hotelId,
            name: 'Grand Ballroom',
            slug: 'grand-ballroom',
            facilities: [],
            images: [],
            priceName: 'Full day package',
            priceType: EventHallPriceType.PER_DAY,
            pricing: { perDayPrice: 5000, currency: 'USD' },
            availabilityDate: new Date('2026-06-10T00:00:00.000Z'),
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        });
        expect(mockPrisma.eventHall.create).toHaveBeenCalledTimes(1);
    });

    it('marks availability false when an active event overlaps', async () => {
        mockPrisma.eventHall.findUnique.mockResolvedValue({
            id: hallId,
            availabilityStatus: EventHallAvailabilityStatus.AVAILABLE,
        });
        mockPrisma.event.findMany.mockResolvedValue([
            {
                id: '33333333-3333-4333-8333-333333333333',
                title: 'Wedding Night',
            },
        ]);

        const availability = await eventHallService.getEventHallAvailability(hallId, {
            startDate: new Date('2026-06-10T18:00:00.000Z'),
            endDate: new Date('2026-06-10T23:00:00.000Z'),
        });

        expect(availability.isAvailable).toBe(false);
        expect(availability.conflictingEvents).toHaveLength(1);
    });

    it('blocks deleting a hall with active events', async () => {
        mockPrisma.event.findFirst.mockResolvedValue({
            id: '33333333-3333-4333-8333-333333333333',
        });

        await expect(eventHallService.deleteEventHall(hallId)).rejects.toThrow(
            'Event hall cannot be deleted while active events are assigned',
        );
        expect(mockPrisma.eventHall.delete).not.toHaveBeenCalled();
    });
});
