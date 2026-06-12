import {
    reservationServiceIdSchema,
    reservationServiceListQuerySchema,
    createReservationServiceSchema,
    updateReservationServiceSchema,
} from '@/app/modules/reservation/reservation-service/reservation-service.validation';

describe('Reservation Service Validation', () => {
    describe('reservationServiceIdSchema', () => {
        it('should accept a valid UUID', () => {
            const result = reservationServiceIdSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' });
            expect(result.success).toBe(true);
        });

        it('should reject an invalid UUID', () => {
            const result = reservationServiceIdSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });
    });

    describe('reservationServiceListQuerySchema', () => {
        it('should accept empty query with defaults', () => {
            const result = reservationServiceListQuerySchema.safeParse({});
            expect(result.success).toBe(true);
            expect(result.data?.page).toBe(1);
            expect(result.data?.limit).toBe(10);
        });

        it('should accept valid reservationId', () => {
            const result = reservationServiceListQuerySchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
            });
            expect(result.success).toBe(true);
        });

        it('should accept valid serviceId', () => {
            const result = reservationServiceListQuerySchema.safeParse({
                serviceId: '550e8400-e29b-41d4-a716-446655440000',
            });
            expect(result.success).toBe(true);
        });

        it('should accept search string', () => {
            const result = reservationServiceListQuerySchema.safeParse({ search: 'spa' });
            expect(result.success).toBe(true);
            expect(result.data?.search).toBe('spa');
        });

        it('should reject limit over 100', () => {
            const result = reservationServiceListQuerySchema.safeParse({ limit: '200' });
            expect(result.success).toBe(false);
        });

        it('should reject invalid reservationId UUID', () => {
            const result = reservationServiceListQuerySchema.safeParse({ reservationId: 'bad-uuid' });
            expect(result.success).toBe(false);
        });
    });

    describe('createReservationServiceSchema', () => {
        it('should accept valid create data', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Airport Transfer',
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(true);
        });

        it('should accept with optional serviceId', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceId: '550e8400-e29b-41d4-a716-446655440001',
                serviceName: 'Airport Transfer',
                quantity: 2,
                unitPrice: 25,
                totalPrice: 50,
            });
            expect(result.success).toBe(true);
        });

        it('should reject without reservationId', () => {
            const result = createReservationServiceSchema.safeParse({
                serviceName: 'Spa',
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject without serviceName', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject empty serviceName', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: '',
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject without quantity', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Spa',
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject zero quantity', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Spa',
                quantity: 0,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject negative unitPrice', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Spa',
                quantity: 1,
                unitPrice: -10,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });

        it('should accept zero totalPrice', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Spa',
                quantity: 1,
                unitPrice: 0,
                totalPrice: 0,
            });
            expect(result.success).toBe(true);
        });

        it('should reject negative totalPrice', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'Spa',
                quantity: 1,
                unitPrice: 50,
                totalPrice: -50,
            });
            expect(result.success).toBe(false);
        });

        it('should reject serviceName over 255 chars', () => {
            const result = createReservationServiceSchema.safeParse({
                reservationId: '550e8400-e29b-41d4-a716-446655440000',
                serviceName: 'a'.repeat(256),
                quantity: 1,
                unitPrice: 50,
                totalPrice: 50,
            });
            expect(result.success).toBe(false);
        });
    });

    describe('updateReservationServiceSchema', () => {
        it('should accept empty body (all optional)', () => {
            const result = updateReservationServiceSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should accept valid partial update', () => {
            const result = updateReservationServiceSchema.safeParse({ serviceName: 'Updated Spa' });
            expect(result.success).toBe(true);
        });

        it('should accept quantity update', () => {
            const result = updateReservationServiceSchema.safeParse({ quantity: 3 });
            expect(result.success).toBe(true);
        });

        it('should accept unitPrice update', () => {
            const result = updateReservationServiceSchema.safeParse({ unitPrice: 75.5 });
            expect(result.success).toBe(true);
        });

        it('should accept totalPrice update', () => {
            const result = updateReservationServiceSchema.safeParse({ totalPrice: 100 });
            expect(result.success).toBe(true);
        });

        it('should accept serviceId update', () => {
            const result = updateReservationServiceSchema.safeParse({
                serviceId: '550e8400-e29b-41d4-a716-446655440000',
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty serviceName', () => {
            const result = updateReservationServiceSchema.safeParse({ serviceName: '' });
            expect(result.success).toBe(false);
        });

        it('should reject invalid serviceId UUID', () => {
            const result = updateReservationServiceSchema.safeParse({ serviceId: 'bad' });
            expect(result.success).toBe(false);
        });

        it('should reject zero quantity', () => {
            const result = updateReservationServiceSchema.safeParse({ quantity: 0 });
            expect(result.success).toBe(false);
        });

        it('should reject negative unitPrice', () => {
            const result = updateReservationServiceSchema.safeParse({ unitPrice: -1 });
            expect(result.success).toBe(false);
        });
    });
});
