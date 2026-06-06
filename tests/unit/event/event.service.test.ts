const mockPrisma = {
    event: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    eventType: {
        findUnique: jest.fn(),
    },
    eventStatus: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
    },
    organizer: {
        findUnique: jest.fn(),
    },
    eventHall: {
        findUnique: jest.fn(),
    },
    eventGallery: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
    },
    $transaction: jest.fn(),
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

const { eventService } = require('../../../src/app/modules/event/root/event.service');

const hotelId = '00000000-0000-4000-8000-000000000000';
const typeId = '11111111-1111-4111-8111-111111111111';
const statusId = '22222222-2222-4222-8222-222222222222';
const hallId = '33333333-3333-4333-8333-333333333333';
const organizerId = '44444444-4444-4444-8444-444444444444';
const eventId = '55555555-5555-4555-8555-555555555555';

const baseEvent = {
    id: eventId,
    hotelId,
    hallId: null,
    title: 'Luxury Wedding Night',
    slug: 'luxury-wedding-night',
    typeId,
    statusId,
    description: null,
    startDate: new Date('2026-07-10T18:00:00.000Z'),
    endDate: new Date('2026-07-10T23:00:00.000Z'),
    capacity: 300,
    ticketPrice: 150,
    thumbnail: null,
    organizerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
};

const draftStatus = { id: 'draft-status-id', name: 'DRAFT' };

const resolvedEvent = {
    ...baseEvent,
    type: { id: typeId, name: 'WEDDING' },
    status: { id: draftStatus.id, name: 'DRAFT' },
    hall: null,
    organizer: null,
    gallery: [],
};

function resetMocks() {
    jest.clearAllMocks();

    mockPrisma.eventStatus.findFirst.mockResolvedValue(draftStatus);
    mockPrisma.eventType.findUnique.mockResolvedValue({ id: typeId });
    mockPrisma.event.findFirst.mockResolvedValue(null);
    mockPrisma.event.findUnique.mockResolvedValue(null);
    mockPrisma.eventHall.findUnique.mockResolvedValue(null);
    mockPrisma.organizer.findUnique.mockResolvedValue(null);
}

describe('event service', () => {
    beforeEach(resetMocks);

    describe('createEvent', () => {
        it('creates an event successfully', async () => {
            mockPrisma.event.create.mockResolvedValue(resolvedEvent);

            const result = await eventService.createEvent({
                hotelId,
                title: 'Luxury Wedding Night',
                typeId,
                startDate: new Date('2026-07-10T18:00:00.000Z'),
                endDate: new Date('2026-07-10T23:00:00.000Z'),
                capacity: 300,
                ticketPrice: 150,
            });

            expect(result).toMatchObject({
                id: eventId,
                title: 'Luxury Wedding Night',
                slug: 'luxury-wedding-night',
                hotelId,
            });
            expect(mockPrisma.event.create).toHaveBeenCalledTimes(1);
        });

        it('rejects when event type not found', async () => {
            mockPrisma.eventType.findUnique.mockResolvedValue(null);

            await expect(
                eventService.createEvent({
                    hotelId,
                    title: 'Test',
                    typeId,
                    startDate: new Date(),
                    endDate: new Date(),
                    capacity: 100,
                    ticketPrice: 50,
                }),
            ).rejects.toThrow('Event type not found');
        });

        it('rejects when hall capacity is exceeded', async () => {
            mockPrisma.eventHall.findUnique.mockResolvedValue({ id: hallId, capacity: 200 });

            await expect(
                eventService.createEvent({
                    hotelId,
                    hallId,
                    title: 'Test',
                    typeId,
                    startDate: new Date(),
                    endDate: new Date(),
                    capacity: 300,
                    ticketPrice: 50,
                }),
            ).rejects.toThrow('Event capacity exceeds event hall capacity');
        });

        it('rejects when hall has conflicting event', async () => {
            mockPrisma.eventHall.findUnique.mockResolvedValue({ id: hallId, capacity: 500 });
            mockPrisma.event.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'conflict-id', title: 'Conflicting Event' });

            await expect(
                eventService.createEvent({
                    hotelId,
                    hallId,
                    title: 'Test',
                    typeId,
                    startDate: new Date(),
                    endDate: new Date(),
                    capacity: 300,
                    ticketPrice: 50,
                }),
            ).rejects.toThrow('Event hall is already booked for this time range');
        });

        it('creates event with all optional fields', async () => {
            mockPrisma.eventStatus.findUnique.mockResolvedValue({ id: statusId, name: 'LIVE' });
            mockPrisma.organizer.findUnique.mockResolvedValue({ id: organizerId });
            mockPrisma.eventHall.findUnique.mockResolvedValue({ id: hallId, capacity: 500 });
            mockPrisma.event.create.mockResolvedValue({
                ...resolvedEvent,
                hallId,
                organizerId,
                description: 'A test event',
                thumbnail: 'https://example.com/thumb.jpg',
            });

            const result = await eventService.createEvent({
                hotelId,
                hallId,
                title: 'Test Event',
                typeId,
                statusId,
                description: 'A test event',
                startDate: new Date('2026-07-10T18:00:00.000Z'),
                endDate: new Date('2026-07-10T23:00:00.000Z'),
                capacity: 300,
                ticketPrice: 150,
                thumbnail: 'https://example.com/thumb.jpg',
                gallery: ['https://example.com/img1.jpg'],
                organizerId,
            });

            expect(result).toBeDefined();
            expect(mockPrisma.event.create).toHaveBeenCalledTimes(1);
        });
    });

    describe('getEvents', () => {
        it('returns all events', async () => {
            mockPrisma.event.findMany.mockResolvedValue([resolvedEvent]);

            const result = await eventService.getEvents({});

            expect(result).toHaveLength(1);
            expect(mockPrisma.event.findMany).toHaveBeenCalledTimes(1);
        });

        it('filters by hotelId', async () => {
            mockPrisma.event.findMany.mockResolvedValue([]);

            await eventService.getEvents({ hotelId });

            expect(mockPrisma.event.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ hotelId }),
                }),
            );
        });
    });

    describe('getLiveEvents', () => {
        it('returns live events', async () => {
            mockPrisma.event.findMany.mockResolvedValue([resolvedEvent]);

            const result = await eventService.getLiveEvents();

            expect(result).toHaveLength(1);
        });
    });

    describe('getEventBySlug', () => {
        it('returns event by slug', async () => {
            mockPrisma.event.findFirst.mockResolvedValue(resolvedEvent);

            const result = await eventService.getEventBySlug('luxury-wedding-night');

            expect(result).not.toBeNull();
            expect(result!.slug).toBe('luxury-wedding-night');
        });

        it('returns null when not found', async () => {
            const result = await eventService.getEventBySlug('non-existent');

            expect(result).toBeNull();
        });
    });

    describe('updateEvent', () => {
        it('updates an event successfully', async () => {
            mockPrisma.event.findUnique.mockResolvedValue(baseEvent);
            mockPrisma.$transaction.mockImplementation(async (cb: Function) => {
                const tx = {
                    event: {
                        update: jest.fn().mockResolvedValue(resolvedEvent),
                        findUniqueOrThrow: jest.fn().mockResolvedValue(resolvedEvent),
                    },
                    eventGallery: {
                        deleteMany: jest.fn(),
                        createMany: jest.fn(),
                    },
                };
                return cb(tx);
            });

            const result = await eventService.updateEvent(eventId, { title: 'Updated Title' });

            expect(result).toMatchObject({ id: eventId });
            expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
        });

        it('throws when event not found', async () => {
            mockPrisma.event.findUnique.mockResolvedValue(null);

            await expect(eventService.updateEvent('non-existent', { title: 'Updated' })).rejects.toThrow('Event not found');
        });
    });

    describe('deleteEvent', () => {
        it('deletes an event successfully', async () => {
            mockPrisma.event.delete.mockResolvedValue(baseEvent);

            await expect(eventService.deleteEvent(eventId)).resolves.toBeUndefined();
            expect(mockPrisma.event.delete).toHaveBeenCalledTimes(1);
        });
    });

    describe('approveEvent', () => {
        it('approves a pending event', async () => {
            mockPrisma.event.findUnique.mockResolvedValue({
                ...baseEvent,
                status: { name: 'PENDING_APPROVAL' },
            });
            mockPrisma.eventStatus.findFirst.mockResolvedValue({ id: statusId, name: 'APPROVED' });
            mockPrisma.event.update.mockResolvedValue(resolvedEvent);

            const result = await eventService.approveEvent(eventId);

            expect(result).toBeDefined();
        });

        it('rejects non-pending events', async () => {
            mockPrisma.event.findUnique.mockResolvedValue({
                ...baseEvent,
                status: { name: 'DRAFT' },
            });

            await expect(eventService.approveEvent(eventId)).rejects.toThrow('Only pending approval events can be approved');
        });

        it('throws when event not found', async () => {
            mockPrisma.event.findUnique.mockResolvedValue(null);

            await expect(eventService.approveEvent('non-existent')).rejects.toThrow('Event not found');
        });
    });

    describe('publishEvent', () => {
        it('publishes an approved event', async () => {
            mockPrisma.event.findUnique.mockResolvedValue({
                ...baseEvent,
                status: { name: 'APPROVED' },
            });
            mockPrisma.eventStatus.findFirst.mockResolvedValue({ id: statusId, name: 'SCHEDULED' });
            mockPrisma.event.update.mockResolvedValue(resolvedEvent);

            const result = await eventService.publishEvent(eventId);

            expect(result).toBeDefined();
        });

        it('rejects non-approved events', async () => {
            mockPrisma.event.findUnique.mockResolvedValue({
                ...baseEvent,
                status: { name: 'DRAFT' },
            });

            await expect(eventService.publishEvent(eventId)).rejects.toThrow('Only approved events can be published');
        });
    });

    describe('archiveEvent', () => {
        it('archives an event', async () => {
            mockPrisma.eventStatus.findFirst.mockResolvedValue({ id: statusId, name: 'ARCHIVED' });
            mockPrisma.event.update.mockResolvedValue(resolvedEvent);

            const result = await eventService.archiveEvent(eventId);

            expect(result).toBeDefined();
        });
    });
});
