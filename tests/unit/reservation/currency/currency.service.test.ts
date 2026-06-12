import { AppError } from '@utils';

const mockPrisma = {
    currency: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
    },
    hotel: {
        findUnique: jest.fn(),
    },
};

jest.mock('@db', () => ({
    prisma: mockPrisma,
}));

import { currencyService } from '@/app/modules/reservation/currency/currency.service';

describe('Currency Service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    const HOTEL_ID = '550e8400-e29b-41d4-a716-446655440000';
    const CURRENCY_ID = '880e8400-e29b-41d4-a716-446655440003';

    describe('getCurrencies', () => {
        it('should return paginated currencies for a hotel', async () => {
            const mockCurrencies = [{ id: CURRENCY_ID, currencyType: 'Fiat', currency: 'USD' }];
            mockPrisma.currency.findMany.mockResolvedValue(mockCurrencies);
            mockPrisma.currency.count.mockResolvedValue(1);

            const result = await currencyService.getCurrencies(HOTEL_ID, { page: 1, limit: 10 });

            expect(result.data).toEqual(mockCurrencies);
            expect(result.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
        });

        it('should return all currencies when hotelId is null (SUPER_ADMIN)', async () => {
            mockPrisma.currency.findMany.mockResolvedValue([]);
            mockPrisma.currency.count.mockResolvedValue(0);

            await currencyService.getCurrencies(null, { page: 1, limit: 10 });

            const whereCall = mockPrisma.currency.findMany.mock.calls[0][0].where;
            expect(whereCall).not.toHaveProperty('hotelId');
        });

        it('should handle search across currencyType and currency', async () => {
            mockPrisma.currency.findMany.mockResolvedValue([]);
            mockPrisma.currency.count.mockResolvedValue(0);

            await currencyService.getCurrencies(HOTEL_ID, { search: 'usd' });

            const whereCall = mockPrisma.currency.findMany.mock.calls[0][0].where;
            expect(whereCall).toHaveProperty('OR');
            expect(whereCall.OR).toHaveLength(2);
        });

        it('should calculate pagination correctly', async () => {
            mockPrisma.currency.findMany.mockResolvedValue([]);
            mockPrisma.currency.count.mockResolvedValue(50);

            const result = await currencyService.getCurrencies(HOTEL_ID, { page: 3, limit: 10 });

            expect(result.pagination).toEqual({ page: 3, limit: 10, total: 50, totalPages: 5 });
        });
    });

    describe('getCurrencyById', () => {
        it('should return a currency when it belongs to the hotel', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.findUnique.mockResolvedValue({ id: CURRENCY_ID, currency: 'USD' });

            const result = await currencyService.getCurrencyById(CURRENCY_ID, HOTEL_ID);

            expect(result).toBeDefined();
            expect(result?.id).toBe(CURRENCY_ID);
        });

        it('should throw 404 when currency not found for hotel', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue(null);

            await expect(currencyService.getCurrencyById(CURRENCY_ID, HOTEL_ID)).rejects.toThrow(AppError);
        });

        it('should allow SUPER_ADMIN (null hotelId) to access any currency', async () => {
            mockPrisma.currency.findUnique
                .mockResolvedValueOnce({ id: CURRENCY_ID })
                .mockResolvedValueOnce({ id: CURRENCY_ID, currency: 'USD' });

            const result = await currencyService.getCurrencyById(CURRENCY_ID, null);

            expect(result).toBeDefined();
        });

        it('should throw 404 for non-existent currency with null hotelId', async () => {
            mockPrisma.currency.findUnique.mockResolvedValue(null);

            await expect(currencyService.getCurrencyById(CURRENCY_ID, null)).rejects.toThrow(AppError);
        });
    });

    describe('createCurrency', () => {
        it('should create a currency with valid data', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: HOTEL_ID, name: 'Test Hotel' });
            mockPrisma.currency.create.mockResolvedValue({ id: CURRENCY_ID, currencyType: 'Fiat', currency: 'USD' });

            const result = await currencyService.createCurrency(HOTEL_ID, {
                currencyType: 'Fiat',
                currency: 'USD',
            });

            expect(result).toBeDefined();
            expect(result.currency).toBe('USD');
        });

        it('should throw 404 when hotel not found', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue(null);

            await expect(
                currencyService.createCurrency(HOTEL_ID, { currencyType: 'Fiat', currency: 'USD' }),
            ).rejects.toMatchObject({ statusCode: 404 });
        });

        it('should connect to hotel correctly', async () => {
            mockPrisma.hotel.findUnique.mockResolvedValue({ id: HOTEL_ID });
            mockPrisma.currency.create.mockResolvedValue({ id: CURRENCY_ID });

            await currencyService.createCurrency(HOTEL_ID, { currencyType: 'Crypto', currency: 'BTC' });

            expect(mockPrisma.currency.create).toHaveBeenCalledWith({
                data: {
                    hotelId: { connect: { id: HOTEL_ID } },
                    currencyType: 'Crypto',
                    currency: 'BTC',
                },
                include: {},
            });
        });
    });

    describe('updateCurrency', () => {
        it('should update a currency', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.findUnique.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.update.mockResolvedValue({ id: CURRENCY_ID, currency: 'EUR' });

            const result = await currencyService.updateCurrency(CURRENCY_ID, HOTEL_ID, { currency: 'EUR' });

            expect(result.currency).toBe('EUR');
        });

        it('should throw 404 when currency not found', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue(null);

            await expect(currencyService.updateCurrency(CURRENCY_ID, HOTEL_ID, { currency: 'EUR' })).rejects.toMatchObject({
                statusCode: 404,
            });
        });

        it('should allow SUPER_ADMIN to update any currency', async () => {
            mockPrisma.currency.findUnique
                .mockResolvedValueOnce({ id: CURRENCY_ID })
                .mockResolvedValueOnce({ id: CURRENCY_ID });
            mockPrisma.currency.update.mockResolvedValue({ id: CURRENCY_ID });

            const result = await currencyService.updateCurrency(CURRENCY_ID, null, { currencyType: 'Digital' });

            expect(result).toBeDefined();
        });

        it('should only update provided fields', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.findUnique.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.update.mockResolvedValue({ id: CURRENCY_ID });

            await currencyService.updateCurrency(CURRENCY_ID, HOTEL_ID, { currency: 'GBP' });

            const updateData = mockPrisma.currency.update.mock.calls[0][0].data;
            expect(updateData).toHaveProperty('currency', 'GBP');
            expect(updateData).not.toHaveProperty('currencyType');
        });
    });

    describe('deleteCurrency', () => {
        it('should delete a currency', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.findUnique.mockResolvedValue({ id: CURRENCY_ID });
            mockPrisma.currency.delete.mockResolvedValue({ id: CURRENCY_ID });

            await currencyService.deleteCurrency(CURRENCY_ID, HOTEL_ID);

            expect(mockPrisma.currency.delete).toHaveBeenCalledWith({ where: { id: CURRENCY_ID } });
        });

        it('should throw 404 when currency not found', async () => {
            mockPrisma.currency.findFirst.mockResolvedValue(null);

            await expect(currencyService.deleteCurrency(CURRENCY_ID, HOTEL_ID)).rejects.toMatchObject({
                statusCode: 404,
            });
        });

        it('should allow SUPER_ADMIN to delete any currency', async () => {
            mockPrisma.currency.findUnique
                .mockResolvedValueOnce({ id: CURRENCY_ID })
                .mockResolvedValueOnce({ id: CURRENCY_ID });
            mockPrisma.currency.delete.mockResolvedValue({ id: CURRENCY_ID });

            await currencyService.deleteCurrency(CURRENCY_ID, null);

            expect(mockPrisma.currency.delete).toHaveBeenCalled();
        });
    });
});
