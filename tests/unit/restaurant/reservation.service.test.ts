const mockPrisma = {
    tableReservation: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

jest.mock('@utils', () => ({
    AppError: class AppError extends Error {
        statusCode: number;
        constructor(statusCode: number, message: string) {
            super(message);
            this.statusCode = statusCode;
        }
    },
}));

const {
    createReservation,
    getReservations,
    getReservationById,
    updateReservation,
    deleteReservation,
} = require('../../../src/app/modules/restaurant/reservation/reservation.service');

describe('Reservation Service', () => {
    const hotelId = 'hotel-001';
    const reservationId = '11111111-1111-4111-8111-111111111111';
    const tableId = '22222222-2222-4222-8222-222222222222';
    const mockReservation = {
        id: reservationId,
        hotelId,
        tableId,
        customerName: 'John Doe',
        phone: '+6591234567',
        reservationTime: new Date('2026-06-20T19:00:00.000Z'),
        guestCount: 4,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createReservation', () => {
        it('creates a reservation with hotelId and PENDING status', async () => {
            mockPrisma.tableReservation.create.mockResolvedValue(mockReservation);

            const result = await createReservation(hotelId, {
                tableId,
                customerName: 'John Doe',
                phone: '+6591234567',
                reservationTime: '2026-06-20T19:00:00.000Z',
                guestCount: 4,
            });

            expect(mockPrisma.tableReservation.create).toHaveBeenCalledWith({
                data: {
                    hotelId,
                    tableId,
                    customerName: 'John Doe',
                    phone: '+6591234567',
                    reservationTime: new Date('2026-06-20T19:00:00.000Z'),
                    guestCount: 4,
                    status: 'PENDING',
                },
            });
            expect(result.customerName).toBe('John Doe');
        });

        it('creates a reservation without tableId', async () => {
            mockPrisma.tableReservation.create.mockResolvedValue({ ...mockReservation, tableId: null });

            const result = await createReservation(hotelId, {
                customerName: 'Jane Doe',
                phone: '+6597654321',
                reservationTime: '2026-06-21T20:00:00.000Z',
                guestCount: 2,
            });

            expect(mockPrisma.tableReservation.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ hotelId, tableId: null }),
                }),
            );
        });
    });

    describe('getReservations', () => {
        it('returns reservations filtered by hotelId', async () => {
            mockPrisma.tableReservation.findMany.mockResolvedValue([mockReservation]);

            const result = await getReservations(hotelId);

            expect(mockPrisma.tableReservation.findMany).toHaveBeenCalledWith({
                where: { hotelId },
                include: {
                    table: { select: { id: true, tableNumber: true, capacity: true } },
                },
                orderBy: { reservationTime: 'asc' },
            });
            expect(result).toHaveLength(1);
        });

        it('returns empty array when no reservations exist', async () => {
            mockPrisma.tableReservation.findMany.mockResolvedValue([]);

            const result = await getReservations(hotelId);

            expect(result).toHaveLength(0);
        });
    });

    describe('getReservationById', () => {
        it('returns reservation with table details after hotel check', async () => {
            const fullReservation = { ...mockReservation, table: { id: tableId, tableNumber: 'T1', capacity: 4 } };
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.findUnique.mockResolvedValue(fullReservation);

            const result = await getReservationById(reservationId, hotelId);

            expect(mockPrisma.tableReservation.findFirst).toHaveBeenCalledWith({
                where: { id: reservationId, hotelId },
                select: { id: true },
            });
            expect(result.id).toBe(reservationId);
        });

        it('throws when reservation not found for hotel', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue(null);

            await expect(getReservationById('nonexistent', hotelId)).rejects.toThrow('Reservation not found');
        });
    });

    describe('updateReservation', () => {
        it('updates reservation fields after hotel check', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.update.mockResolvedValue({ ...mockReservation, guestCount: 6 });

            const result = await updateReservation(reservationId, hotelId, { guestCount: 6 });

            expect(mockPrisma.tableReservation.findFirst).toHaveBeenCalledWith({
                where: { id: reservationId, hotelId },
                select: { id: true },
            });
            expect(result.guestCount).toBe(6);
        });

        it('updates only provided fields', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.update.mockResolvedValue({ ...mockReservation, phone: '+6590000000' });

            await updateReservation(reservationId, hotelId, { phone: '+6590000000' });

            expect(mockPrisma.tableReservation.update).toHaveBeenCalledWith({
                where: { id: reservationId },
                data: { phone: '+6590000000' },
            });
        });

        it('updates status field', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.update.mockResolvedValue({ ...mockReservation, status: 'CONFIRMED' });

            const result = await updateReservation(reservationId, hotelId, { status: 'CONFIRMED' });

            expect(result.status).toBe('CONFIRMED');
        });

        it('converts reservationTime string to Date', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.update.mockResolvedValue(mockReservation);

            await updateReservation(reservationId, hotelId, { reservationTime: '2026-06-25T21:00:00.000Z' });

            expect(mockPrisma.tableReservation.update).toHaveBeenCalledWith({
                where: { id: reservationId },
                data: { reservationTime: new Date('2026-06-25T21:00:00.000Z') },
            });
        });

        it('throws when reservation not found for hotel', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue(null);

            await expect(updateReservation('nonexistent', hotelId, { guestCount: 2 })).rejects.toThrow('Reservation not found');
            expect(mockPrisma.tableReservation.update).not.toHaveBeenCalled();
        });
    });

    describe('deleteReservation', () => {
        it('deletes an existing reservation after hotel check', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue({ id: reservationId });
            mockPrisma.tableReservation.delete.mockResolvedValue(mockReservation);

            const result = await deleteReservation(reservationId, hotelId);

            expect(mockPrisma.tableReservation.delete).toHaveBeenCalledWith({ where: { id: reservationId } });
            expect(result.id).toBe(reservationId);
        });

        it('throws when reservation not found for hotel', async () => {
            mockPrisma.tableReservation.findFirst.mockResolvedValue(null);

            await expect(deleteReservation('nonexistent', hotelId)).rejects.toThrow('Reservation not found');
            expect(mockPrisma.tableReservation.delete).not.toHaveBeenCalled();
        });
    });
});
