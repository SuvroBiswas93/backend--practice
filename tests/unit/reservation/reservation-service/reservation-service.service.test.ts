import { AppError } from '@utils';

const mockPrisma = {
    reservationService: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
    },
    reservation: {
        findFirst: jest.fn(),
    },
    hotelService: {
        findUnique: jest.fn(),
    },
};

jest.mock('@db', () => ({
    prisma: mockPrisma,
}));

import { reservationServiceService } from '@/app/modules/reservation/reservation-service/reservation-service.service';

describe('Reservation Service Module', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const HOTEL_ID = '550e8400-e29b-41d4-a716-446655440000';
    const SERVICE_ID = '770e8400-e29b-41d4-a716-446655440002';
    const RESERVATION_ID = '660e8400-e29b-41d4-a716-446655440001';

    describe('getReservationServices', () => {
        it('should return paginated reservation services for a hotel', async () => {
            const mockServices = [{ id: SERVICE_ID, serviceName: 'Spa' }];
            mockPrisma.reservationService.findMany.mockResolvedValue(mockServices);
            mockPrisma.reservationService.count.mockResolvedValue(1);

            const result = await reservationServiceService.getReservationServices(HOTEL_ID, { page: 1, limit: 10 });

            expect(result.data).toEqual(mockServices);
            expect(result.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
        });

        it('should return all services when hotelId is null (SUPER_ADMIN)', async () => {
            mockPrisma.reservationService.findMany.mockResolvedValue([]);
            mockPrisma.reservationService.count.mockResolvedValue(0);

            await reservationServiceService.getReservationServices(null, { page: 1, limit: 10 });

            const whereCall = mockPrisma.reservationService.findMany.mock.calls[0][0].where;
            expect(whereCall).not.toHaveProperty('reservation');
        });

        it('should filter by reservationId', async () => {
            mockPrisma.reservationService.findMany.mockResolvedValue([]);
            mockPrisma.reservationService.count.mockResolvedValue(0);

            await reservationServiceService.getReservationServices(HOTEL_ID, { reservationId: RESERVATION_ID });

            const whereCall = mockPrisma.reservationService.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('reservationId', RESERVATION_ID);
        });

        it('should filter by serviceId', async () => {
            mockPrisma.reservationService.findMany.mockResolvedValue([]);
            mockPrisma.reservationService.count.mockResolvedValue(0);

            await reservationServiceService.getReservationServices(HOTEL_ID, { serviceId: 'svc-123' });

            const whereCall = mockPrisma.reservationService.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('serviceId', 'svc-123');
        });

        it('should handle search', async () => {
            mockPrisma.reservationService.findMany.mockResolvedValue([]);
            mockPrisma.reservationService.count.mockResolvedValue(0);

            await reservationServiceService.getReservationServices(HOTEL_ID, { search: 'spa' });

            const whereCall = mockPrisma.reservationService.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('OR');
        });

        it('should calculate pagination correctly', async () => {
            mockPrisma.reservationService.findMany.mockResolvedValue([]);
            mockPrisma.reservationService.count.mockResolvedValue(25);

            const result = await reservationServiceService.getReservationServices(HOTEL_ID, { page: 2, limit: 10 });

            expect(result.pagination.totalPages).toBe(3);
        });
    });

    describe('getReservationServiceById', () => {
        it('should return a service when it belongs to the hotel', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.findUnique.mockResolvedValue({ id: SERVICE_ID, serviceName: 'Spa' });

            const result = await reservationServiceService.getReservationServiceById(SERVICE_ID, HOTEL_ID);

            expect(result).toBeDefined();
            expect(result?.id).toBe(SERVICE_ID);
        });

        it('should throw 404 when service not found for hotel', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue(null);

            await expect(reservationServiceService.getReservationServiceById(SERVICE_ID, HOTEL_ID)).rejects.toThrow(AppError);
        });

        it('should allow SUPER_ADMIN (null hotelId) to access any service', async () => {
            mockPrisma.reservationService.findUnique
                .mockResolvedValueOnce({ id: SERVICE_ID }) // assert
                .mockResolvedValueOnce({ id: SERVICE_ID, serviceName: 'Spa' }); // find

            const result = await reservationServiceService.getReservationServiceById(SERVICE_ID, null);

            expect(result).toBeDefined();
        });

        it('should throw 404 for non-existent service with null hotelId', async () => {
            mockPrisma.reservationService.findUnique.mockResolvedValue(null);

            await expect(reservationServiceService.getReservationServiceById(SERVICE_ID, null)).rejects.toThrow(AppError);
        });
    });

    describe('createReservationService', () => {
        it('should create a reservation service with valid data', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue({ id: RESERVATION_ID, status: 'CONFIRMED' });
            mockPrisma.reservationService.create.mockResolvedValue({ id: SERVICE_ID, serviceName: 'Spa' });

            const result = await reservationServiceService.createReservationService(HOTEL_ID, {
                reservationId: RESERVATION_ID,
                serviceName: 'Spa',
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });

            expect(result).toBeDefined();
            expect(result.serviceName).toBe('Spa');
        });

        it('should throw 404 when reservation not found for hotel', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue(null);

            await expect(
                reservationServiceService.createReservationService(HOTEL_ID, {
                    reservationId: RESERVATION_ID,
                    serviceName: 'Spa',
                    quantity: 1,
                    unitPrice: 50,
                    totalPrice: 50,
                }),
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it('should verify hotelService exists when serviceId provided', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue({ id: RESERVATION_ID });
            mockPrisma.hotelService.findUnique.mockResolvedValue(null);

            await expect(
                reservationServiceService.createReservationService(HOTEL_ID, {
                    reservationId: RESERVATION_ID,
                    serviceId: 'invalid-svc',
                    serviceName: 'Spa',
                    quantity: 1,
                    unitPrice: 50,
                    totalPrice: 50,
                }),
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it('should create without serviceId', async () => {
            mockPrisma.reservation.findFirst.mockResolvedValue({ id: RESERVATION_ID });
            mockPrisma.reservationService.create.mockResolvedValue({ id: SERVICE_ID });

            const result = await reservationServiceService.createReservationService(HOTEL_ID, {
                reservationId: RESERVATION_ID,
                serviceName: 'Custom Service',
                quantity: 2,
                unitPrice: 25,
                totalPrice: 50,
            });

            expect(result).toBeDefined();
            expect(mockPrisma.hotelService.findUnique).not.toHaveBeenCalled();
        });
    });

    describe('updateReservationService', () => {
        it('should update a reservation service', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.findUnique.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.update.mockResolvedValue({ id: SERVICE_ID, serviceName: 'Updated' });

            const result = await reservationServiceService.updateReservationService(SERVICE_ID, HOTEL_ID, {
                serviceName: 'Updated',
            });

            expect(result.serviceName).toBe('Updated');
        });

        it('should throw 404 when service not found', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue(null);

            await expect(
                reservationServiceService.updateReservationService(SERVICE_ID, HOTEL_ID, { serviceName: 'Test' }),
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it('should allow SUPER_ADMIN to update any service', async () => {
            mockPrisma.reservationService.findUnique
                .mockResolvedValueOnce({ id: SERVICE_ID }) // assert
                .mockResolvedValueOnce({ id: SERVICE_ID }); // find
            mockPrisma.reservationService.update.mockResolvedValue({ id: SERVICE_ID });

            const result = await reservationServiceService.updateReservationService(SERVICE_ID, null, { quantity: 5 });

            expect(result).toBeDefined();
        });

        it('should verify hotelService when serviceId changes', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.findUnique.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.hotelService.findUnique.mockResolvedValue(null);

            await expect(
                reservationServiceService.updateReservationService(SERVICE_ID, HOTEL_ID, {
                    serviceId: 'new-svc-id',
                }),
            ).rejects.toMatchObject({ statusCode: 404 });
        });
    });

    describe('deleteReservationService', () => {
        it('should delete a reservation service', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.findUnique.mockResolvedValue({ id: SERVICE_ID });
            mockPrisma.reservationService.delete.mockResolvedValue({ id: SERVICE_ID });

            await reservationServiceService.deleteReservationService(SERVICE_ID, HOTEL_ID);

            expect(mockPrisma.reservationService.delete).toHaveBeenCalledWith({ where: { id: SERVICE_ID } });
        });

        it('should throw 404 when service not found', async () => {
            mockPrisma.reservationService.findFirst.mockResolvedValue(null);

            await expect(reservationServiceService.deleteReservationService(SERVICE_ID, HOTEL_ID)).rejects.toMatchObject({
                statusCode: 404,
            });
        });

        it('should allow SUPER_ADMIN to delete any service', async () => {
            mockPrisma.reservationService.findUnique
                .mockResolvedValueOnce({ id: SERVICE_ID })
                .mockResolvedValueOnce({ id: SERVICE_ID });
            mockPrisma.reservationService.delete.mockResolvedValue({ id: SERVICE_ID });

            await reservationServiceService.deleteReservationService(SERVICE_ID, null);

            expect(mockPrisma.reservationService.delete).toHaveBeenCalled();
        });
    });
});
