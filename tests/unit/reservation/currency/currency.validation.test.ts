import { currencyIdSchema, currencyListQuerySchema, createCurrencySchema, updateCurrencySchema } from '@/app/modules/reservation/currency/currency.validation';

describe('Currency Validation', () => {
    describe('currencyIdSchema', () => {
        it('should accept a valid UUID', () => {
            const result = currencyIdSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' });
            expect(result.success).toBe(true);
        });

        it('should reject an invalid UUID', () => {
            const result = currencyIdSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });
    });

    describe('currencyListQuerySchema', () => {
        it('should accept empty query with defaults', () => {
            const result = currencyListQuerySchema.safeParse({});
            expect(result.success).toBe(true);
            expect(result.data?.page).toBe(1);
            expect(result.data?.limit).toBe(10);
        });

        it('should accept valid page and limit', () => {
            const result = currencyListQuerySchema.safeParse({ page: '3', limit: '25' });
            expect(result.success).toBe(true);
            expect(result.data?.page).toBe(3);
            expect(result.data?.limit).toBe(25);
        });

        it('should accept search string', () => {
            const result = currencyListQuerySchema.safeParse({ search: 'usd' });
            expect(result.success).toBe(true);
        });

        it('should reject limit over 100', () => {
            const result = currencyListQuerySchema.safeParse({ limit: '200' });
            expect(result.success).toBe(false);
        });

        it('should reject negative page', () => {
            const result = currencyListQuerySchema.safeParse({ page: '-1' });
            expect(result.success).toBe(false);
        });
    });

    describe('createCurrencySchema', () => {
        it('should accept valid create data', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: 'Fiat',
                currency: 'USD',
            });
            expect(result.success).toBe(true);
        });

        it('should reject without hotelId', () => {
            const result = createCurrencySchema.safeParse({
                currencyType: 'Fiat',
                currency: 'USD',
            });
            expect(result.success).toBe(false);
        });

        it('should reject invalid hotelId UUID', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: 'not-a-uuid',
                currencyType: 'Fiat',
                currency: 'USD',
            });
            expect(result.success).toBe(false);
        });

        it('should reject without currencyType', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currency: 'USD',
            });
            expect(result.success).toBe(false);
        });

        it('should reject empty currencyType', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: '',
                currency: 'USD',
            });
            expect(result.success).toBe(false);
        });

        it('should reject without currency', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: 'Fiat',
            });
            expect(result.success).toBe(false);
        });

        it('should reject empty currency', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: 'Fiat',
                currency: '',
            });
            expect(result.success).toBe(false);
        });

        it('should reject currencyType over 50 chars', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: 'a'.repeat(51),
                currency: 'USD',
            });
            expect(result.success).toBe(false);
        });

        it('should reject currency over 10 chars', () => {
            const result = createCurrencySchema.safeParse({
                hotelId: '550e8400-e29b-41d4-a716-446655440000',
                currencyType: 'Fiat',
                currency: 'a'.repeat(11),
            });
            expect(result.success).toBe(false);
        });
    });

    describe('updateCurrencySchema', () => {
        it('should accept empty body (all optional)', () => {
            const result = updateCurrencySchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should accept valid currencyType update', () => {
            const result = updateCurrencySchema.safeParse({ currencyType: 'Crypto' });
            expect(result.success).toBe(true);
        });

        it('should accept valid currency update', () => {
            const result = updateCurrencySchema.safeParse({ currency: 'EUR' });
            expect(result.success).toBe(true);
        });

        it('should accept both fields', () => {
            const result = updateCurrencySchema.safeParse({ currencyType: 'Digital', currency: 'BTC' });
            expect(result.success).toBe(true);
        });

        it('should reject empty currencyType', () => {
            const result = updateCurrencySchema.safeParse({ currencyType: '' });
            expect(result.success).toBe(false);
        });

        it('should reject empty currency', () => {
            const result = updateCurrencySchema.safeParse({ currency: '' });
            expect(result.success).toBe(false);
        });

        it('should reject currencyType over 50 chars', () => {
            const result = updateCurrencySchema.safeParse({ currencyType: 'a'.repeat(51) });
            expect(result.success).toBe(false);
        });

        it('should reject currency over 10 chars', () => {
            const result = updateCurrencySchema.safeParse({ currency: 'a'.repeat(11) });
            expect(result.success).toBe(false);
        });
    });
});
