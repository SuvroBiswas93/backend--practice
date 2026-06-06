const mockPrisma = {
    hotel: {
        findUnique: jest.fn(),
    },
    eventType: {
        create: jest.fn(),
        delete: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

const { eventTypeService } = require('../../../src/app/modules/event/event-type/event-type.service');

const eventTypeId = '11111111-1111-4111-8111-111111111111';
const hotelId = '22222222-2222-4222-8222-222222222222';

describe('event type service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createEventType', () => {
        it('creates an event type successfully', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: hotelId });
            mockPrisma.eventType.findFirst.mockResolvedValue(null);
            mockPrisma.eventType.create.mockImplementation(async ({ data }) => ({ id: eventTypeId, ...data }));

            const result = await eventTypeService.createEventType({ hotelId, name: 'WEDDING' });

            expect(result).toMatchObject({
                id: eventTypeId,
                name: 'WEDDING',
            });
            expect(mockPrisma.eventType.create).toHaveBeenCalledTimes(1);
        });

        it('rejects duplicate name', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: hotelId });
            mockPrisma.eventType.findFirst.mockResolvedValue({ id: eventTypeId, name: 'WEDDING' });

            await expect(eventTypeService.createEventType({ hotelId, name: 'WEDDING' })).rejects.toThrow('Event type with this name already exists');
            expect(mockPrisma.eventType.create).not.toHaveBeenCalled();
        });
    });

    describe('getEventTypes', () => {
        it('returns all event types', async () => {
            mockPrisma.eventType.findMany.mockResolvedValue([
                { id: eventTypeId, name: 'WEDDING' },
                { id: '33333333-3333-4333-8333-333333333333', name: 'CORPORATE' },
            ]);

            const result = await eventTypeService.getEventTypes({});

            expect(result).toHaveLength(2);
            expect(mockPrisma.eventType.findMany).toHaveBeenCalledTimes(1);
        });

        it('filters by search term', async () => {
            mockPrisma.eventType.findMany.mockResolvedValue([{ id: eventTypeId, name: 'WEDDING' }]);

            const result = await eventTypeService.getEventTypes({ search: 'WEDDING' });

            expect(result).toHaveLength(1);
            expect(mockPrisma.eventType.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ name: expect.objectContaining({ contains: 'WEDDING' }) }),
                }),
            );
        });
    });

    describe('getEventTypeById', () => {
        it('returns an event type by id', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue({ id: eventTypeId, name: 'WEDDING' });

            const result = await eventTypeService.getEventTypeById(eventTypeId);

            expect(result).toMatchObject({ id: eventTypeId, name: 'WEDDING' });
        });

        it('throws when event type not found', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue(null);

            await expect(eventTypeService.getEventTypeById('non-existent-id')).rejects.toThrow('Event type not found');
        });
    });

    describe('updateEventType', () => {
        it('updates an event type successfully', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue({ id: eventTypeId, name: 'WEDDING', hotelId });
            mockPrisma.eventType.findFirst.mockResolvedValue(null);
            mockPrisma.eventType.update.mockImplementation(async ({ data }) => ({ id: eventTypeId, ...data }));

            const result = await eventTypeService.updateEventType(eventTypeId, { name: 'CORPORATE' });

            expect(result).toMatchObject({ id: eventTypeId, name: 'CORPORATE' });
            expect(mockPrisma.eventType.update).toHaveBeenCalledTimes(1);
        });

        it('rejects duplicate name on update', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue({ id: eventTypeId, name: 'WEDDING', hotelId });
            mockPrisma.eventType.findFirst.mockResolvedValue({ id: '33333333-3333-4333-8333-333333333333', name: 'CORPORATE' });

            await expect(eventTypeService.updateEventType(eventTypeId, { name: 'CORPORATE' })).rejects.toThrow('Event type with this name already exists');
            expect(mockPrisma.eventType.update).not.toHaveBeenCalled();
        });

        it('throws when event type not found', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue(null);

            await expect(eventTypeService.updateEventType('non-existent-id', { name: 'CORPORATE' })).rejects.toThrow('Event type not found');
        });
    });

    describe('deleteEventType', () => {
        it('deletes an event type successfully', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue({ id: eventTypeId, name: 'WEDDING' });
            mockPrisma.eventType.delete.mockResolvedValue({ id: eventTypeId, name: 'WEDDING' });

            await expect(eventTypeService.deleteEventType(eventTypeId)).resolves.toBeDefined();
            expect(mockPrisma.eventType.delete).toHaveBeenCalledTimes(1);
        });

        it('throws when event type not found', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue(null);

            await expect(eventTypeService.deleteEventType('non-existent-id')).rejects.toThrow('Event type not found');
            expect(mockPrisma.eventType.delete).not.toHaveBeenCalled();
        });
    });
});
