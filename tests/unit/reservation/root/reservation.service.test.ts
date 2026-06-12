import { AppError } from '@utils';

const mockPrisma = {
    reservation: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
    },
};

jest.mock('@db', () => ({
    prisma: mockPrisma,
}));

import { reservationService } from '@/app/modules/reservation/root/reservation.service';

describe('Reservation Service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const HOTEL_ID = '550e8400-e29b-41d4-a716-446655440000';
    const RESERVATION_ID = '660e8400-e29b-41d4-a716-446655440001';

    describe('getReservations', () => {
        it('should return paginated reservations for a hotel', async () => {
            const mockReservations = [{ id: RESERVATION_ID, status: 'CONFIRMED' }];
            mockPrisma.reservation.findMany.mockResolvedValue(mockReservations);
            mockPrisma.reservation.count.mockResolvedValue(1);

            const result = await reservationService.getReservations(HOTEL_ID, { page: 1, limit: 10 });

            expect(result.data).toEqual(mockReservations);
            expect(result.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
            expect(mockPrisma.reservation.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ deletedAt: null }),
                    skip: 0,
                    take: 10,
                }),
            );
        });

        it('should return all reservations when hotelId is null (SUPER_ADMIN)', async () => {
            const mockReservations = [{ id: RESERVATION_ID }];
            mockPrisma.reservation.findMany.mockResolvedValue(mockReservations);
            mockPrisma.reservation.count.mockResolvedValue(1);

            const result = await reservationService.getReservations(null, { page: 1, limit: 10 });

            expect(result.data).toEqual(mockReservations);
            const whereCall = mockPrisma.reservation.findMany.mock.calls[0][0].where;
            expect(whereCall).not.toHaveProperty('reservationRooms');
        });

        it('should filter by status', async () => {
            mockPrisma.reservation.findMany.mockResolvedValue([]);
            mockPrisma.reservation.count.mockResolvedValue(0);

            await reservationService.getReservations(HOTEL_ID, { status: 'CANCELLED' });

            const whereCall = mockPrisma.reservation.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('status', 'CANCELLED');
        });

        it('should filter by guestId', async () => {
            mockPrisma.reservation.findMany.mockResolvedValue([]);
            mockPrisma.reservation.count.mockResolvedValue(0);

            await reservationService.getReservations(HOTEL_ID, { guestId: 'guest-123' });

            const whereCall = mockPrisma.reservation.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('guestId', 'guest-123');
        });

        it('should handle search across guest fields', async () => {
            mockPrisma.reservation.findMany.mockResolvedValue([]);
            mockPrisma.reservation.count.mockResolvedValue(0);

            await reservationService.getReservations(HOTEL_ID, { search: 'john' });

            const whereCall = mockPrisma.reservation.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('OR');
            expect(whereCall.OR).toHaveLength(4);
        });

        it('should calculate pagination correctly', async () => {
            mockPrisma.reservation.findMany.mockResolvedValue([]);
            mockPrisma.reservation.count.mockResolvedValue(25);

            const result = await reservationService.getReservations(HOTEL_ID, { page: 2, limit: 10 });

            expect(result.pagination).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
        });
    });

    describe('getReservationById', () => {
        it('should return a reservation when it belongs to the hotel', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assertReservationBelongsToHotel
                .mockResolvedValueOnce({ id: RESERVATION_ID, guest: {}, reservationRooms: [] }); // findFirst

            const result = await reservationService.getReservationById(RESERVATION_ID, HOTEL_ID);

            expect(result).toBeDefined();
            expect(result?.id).toBe(RESERVATION_ID);
        });

        it('should throw 404 when reservation not found for hotel', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue(null);

            await expect(reservationService.getReservationById(RESERVATION_ID, HOTEL_ID)).rejects.toThrow(AppError);
            await expect(reservationService.getReservationById(RESERVATION_ID, HOTEL_ID)).rejects.toMatchObject({ statusCode: 404 });
        });

        it('should allow SUPER_ADMIN (null hotelId) to access any reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assertReservationBelongsToHotel
                .mockResolvedValueOnce({ id: RESERVATION_ID, guest: {} }); // findFirst

            const result = await reservationService.getReservationById(RESERVATION_ID, null);

            expect(result).toBeDefined();
            expect(result?.id).toBe(RESERVATION_ID);
        });

        it('should throw 404 for non-existent reservation with null hotelId', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue(null);

            await expect(reservationService.getReservationById(RESERVATION_ID, null)).rejects.toThrow(AppError);
        });
    });

    describe('updateReservation', () => {
        it('should update a reservation with valid data', async () => {
            const mockReservation = { id: RESERVATION_ID, status: 'CONFIRMED' };
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert
                .mockResolvedValueOnce(mockReservation); // find for status check
            mockPrisma.reservation.update.mockResolvedValue({ ...mockReservation, totalPrice: 200 });

            const result = await reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, { totalPrice: 200 });

            expect(result.totalPrice).toBe(200);
            expect(mockPrisma.reservation.update).toHaveBeenCalled();
        });

        it('should throw 400 when updating a cancelled reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CANCELLED' }); // status check

            await expect(reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, { totalPrice: 200 })).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('should throw 400 when updating a checked-out reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CHECKED_OUT' });

            await expect(reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, { totalPrice: 200 })).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('should throw 400 when updating a refunded reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'REFUNDED' });

            await expect(reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, { totalPrice: 200 })).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('should throw 400 when updating a no-show reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'NO_SHOW' });

            await expect(reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, { totalPrice: 200 })).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('should allow SUPER_ADMIN to update any reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID }) // assert (null hotelId)
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID, totalPrice: 200 });

            const result = await reservationService.updateReservation(RESERVATION_ID, null, { totalPrice: 200 });

            expect(result).toBeDefined();
        });

        it('should update guest nested data', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'PENDING' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, {
                guest: { firstName: 'Jane', email: 'jane@test.com' },
            });

            const updateData = mockPrisma.reservation.update.mock.calls[0][0].data;
            expect(updateData).toHaveProperty('guest');
        });

        it('should update reservationRooms nested data', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'PENDING' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.updateReservation(RESERVATION_ID, HOTEL_ID, {
                reservationRooms: [{ id: 'room-1', pricePerNight: 150 }],
            });

            const updateData = mockPrisma.reservation.update.mock.calls[0][0].data;
            expect(updateData).toHaveProperty('reservationRooms');
        });
    });

    describe('updateReservationStatus', () => {
        it('should update status to CONFIRMED', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'PENDING' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID, status: 'CONFIRMED' });

            const result = await reservationService.updateReservationStatus(RESERVATION_ID, HOTEL_ID, { status: 'CONFIRMED' });

            expect(result.status).toBe('CONFIRMED');
        });

        it('should require cancellationReason when cancelling', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });

            await expect(
                reservationService.updateReservationStatus(RESERVATION_ID, HOTEL_ID, { status: 'CANCELLED' }),
            ).rejects.toMatchObject({ statusCode: 400 });
        });

        it('should allow CANCELLED with cancellationReason', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID, status: 'CANCELLED' });

            const result = await reservationService.updateReservationStatus(RESERVATION_ID, HOTEL_ID, {
                status: 'CANCELLED',
                cancellationReason: 'Guest request',
            });

            expect(result.status).toBe('CANCELLED');
        });

        it('should throw 400 when changing from terminal status', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CHECKED_OUT' });

            await expect(
                reservationService.updateReservationStatus(RESERVATION_ID, HOTEL_ID, { status: 'CONFIRMED' }),
            ).rejects.toMatchObject({ statusCode: 400 });
        });

        it('should set cancelledAt when cancelling', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.updateReservationStatus(RESERVATION_ID, HOTEL_ID, {
                status: 'CANCELLED',
                cancellationReason: 'Guest request',
                cancelledAt: '2026-01-01T00:00:00.000Z',
            });

            const updateData = mockPrisma.reservation.update.mock.calls[0][0].data;
            expect(updateData).toHaveProperty('cancelledAt');
            expect(updateData).toHaveProperty('cancellationReason', 'Guest request');
        });
    });

    describe('deleteReservation', () => {
        it('should soft delete a reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.deleteReservation(RESERVATION_ID, HOTEL_ID);

            expect(mockPrisma.reservation.update).toHaveBeenCalledWith({
                where: { id: RESERVATION_ID },
                data: { deletedAt: expect.any(Date) },
            });
        });

        it('should throw 400 when deleting a checked-in reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CHECKED_IN' });

            await expect(reservationService.deleteReservation(RESERVATION_ID, HOTEL_ID)).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('should throw 404 when reservation not found', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue(null);

            await expect(reservationService.deleteReservation(RESERVATION_ID, HOTEL_ID)).rejects.toMatchObject({
                statusCode: 404,
            });
        });

        it('should allow SUPER_ADMIN to delete any reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.deleteReservation(RESERVATION_ID, null);

            expect(mockPrisma.reservation.update).toHaveBeenCalled();
        });

        it('should allow deleting PENDING reservation', async () => {
            mockPrisma.reservation.findFirst
                .mockResolvedValueOnce({ id: RESERVATION_ID })
                .mockResolvedValueOnce({ id: RESERVATION_ID, status: 'PENDING' });
            mockPrisma.reservation.update.mockResolvedValue({ id: RESERVATION_ID });

            await reservationService.deleteReservation(RESERVATION_ID, HOTEL_ID);

            expect(mockPrisma.reservation.update).toHaveBeenCalled();
        });
    });
});
