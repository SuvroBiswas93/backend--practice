const mockPrisma = {
    hotel: {
        findUnique: jest.fn(),
    },
    eventStatus: {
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

const { eventStatusService } = require('../../../src/app/modules/event/event-status/event-status.service');

const eventStatusId = '11111111-1111-4111-8111-111111111111';
const hotelId = '22222222-2222-4222-8222-222222222222';

describe('event status service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createEventStatus', () => {
        it('creates an event status successfully', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: hotelId });
            mockPrisma.eventStatus.findFirst.mockResolvedValue(null);
            mockPrisma.eventStatus.create.mockImplementation(async ({ data }) => ({ id: eventStatusId, ...data }));

            const result = await eventStatusService.createEventStatus({ hotelId, name: 'DRAFT' });

            expect(result).toMatchObject({
                id: eventStatusId,
                name: 'DRAFT',
            });
            expect(mockPrisma.eventStatus.create).toHaveBeenCalledTimes(1);
        });

        it('rejects duplicate name', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: hotelId });
            mockPrisma.eventStatus.findFirst.mockResolvedValue({ id: eventStatusId, name: 'DRAFT' });

            await expect(eventStatusService.createEventStatus({ hotelId, name: 'DRAFT' })).rejects.toThrow('Event status with this name already exists');
            expect(mockPrisma.eventStatus.create).not.toHaveBeenCalled();
        });
    });

    describe('getEventStatuses', () => {
        it('returns all event statuses', async () => {
            mockPrisma.eventStatus.findMany.mockResolvedValue([
                { id: eventStatusId, name: 'DRAFT' },
                { id: '33333333-3333-4333-8333-333333333333', name: 'LIVE' },
            ]);

            const result = await eventStatusService.getEventStatuses({});

            expect(result).toHaveLength(2);
            expect(mockPrisma.eventStatus.findMany).toHaveBeenCalledTimes(1);
        });

        it('filters by search term', async () => {
            mockPrisma.eventStatus.findMany.mockResolvedValue([{ id: eventStatusId, name: 'DRAFT' }]);

            const result = await eventStatusService.getEventStatuses({ search: 'DRAFT' });

            expect(result).toHaveLength(1);
            expect(mockPrisma.eventStatus.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ name: expect.objectContaining({ contains: 'DRAFT' }) }),
                }),
            );
        });
    });

    describe('getEventStatusById', () => {
        it('returns an event status by id', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue({ id: eventStatusId, name: 'DRAFT' });

            const result = await eventStatusService.getEventStatusById(eventStatusId);

            expect(result).toMatchObject({ id: eventStatusId, name: 'DRAFT' });
        });

        it('throws when event status not found', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue(null);

            await expect(eventStatusService.getEventStatusById('non-existent-id')).rejects.toThrow('Event status not found');
        });
    });

    describe('updateEventStatus', () => {
        it('updates an event status successfully', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue({ id: eventStatusId, name: 'DRAFT', hotelId });
            mockPrisma.eventStatus.findFirst.mockResolvedValue(null);
            mockPrisma.eventStatus.update.mockImplementation(async ({ data }) => ({ id: eventStatusId, ...data }));

            const result = await eventStatusService.updateEventStatus(eventStatusId, { name: 'PENDING_APPROVAL' });

            expect(result).toMatchObject({ id: eventStatusId, name: 'PENDING_APPROVAL' });
            expect(mockPrisma.eventStatus.update).toHaveBeenCalledTimes(1);
        });

        it('rejects duplicate name on update', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue({ id: eventStatusId, name: 'DRAFT', hotelId });
            mockPrisma.eventStatus.findFirst.mockResolvedValue({ id: '33333333-3333-4333-8333-333333333333', name: 'LIVE' });

            await expect(eventStatusService.updateEventStatus(eventStatusId, { name: 'LIVE' })).rejects.toThrow('Event status with this name already exists');
            expect(mockPrisma.eventStatus.update).not.toHaveBeenCalled();
        });

        it('throws when event status not found', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue(null);

            await expect(eventStatusService.updateEventStatus('non-existent-id', { name: 'LIVE' })).rejects.toThrow('Event status not found');
        });
    });

    describe('deleteEventStatus', () => {
        it('deletes an event status successfully', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue({ id: eventStatusId, name: 'DRAFT' });
            mockPrisma.eventStatus.delete.mockResolvedValue({ id: eventStatusId, name: 'DRAFT' });

            await expect(eventStatusService.deleteEventStatus(eventStatusId)).resolves.toBeDefined();
            expect(mockPrisma.eventStatus.delete).toHaveBeenCalledTimes(1);
        });

        it('throws when event status not found', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue(null);

            await expect(eventStatusService.deleteEventStatus('non-existent-id')).rejects.toThrow('Event status not found');
            expect(mockPrisma.eventStatus.delete).not.toHaveBeenCalled();
        });
    });
});
