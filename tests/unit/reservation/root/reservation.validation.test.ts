import { reservationIdSchema, reservationListQuerySchema, updateReservationSchema, updateReservationStatusSchema } from '@/app/modules/reservation/root/reservation.validation';

describe('Reservation Validation', () => {
    describe('reservationIdSchema', () => {
        it('should accept a valid UUID', () => {
            const result = reservationIdSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' });
            expect(result.success).toBe(true);
        });

        it('should reject an invalid UUID', () => {
            const result = reservationIdSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });

        it('should reject an empty id', () => {
            const result = reservationIdSchema.safeParse({ id: '' });
            expect(result.success).toBe(false);
        });
    });

    describe('reservationListQuerySchema', () => {
        it('should accept empty query', () => {
            const result = reservationListQuerySchema.safeParse({});
            expect(result.success).toBe(true);
            expect(result.data?.page).toBe(1);
            expect(result.data?.limit).toBe(10);
        });

        it('should accept valid page and limit', () => {
            const result = reservationListQuerySchema.safeParse({ page: '2', limit: '20' });
            expect(result.success).toBe(true);
            expect(result.data?.page).toBe(2);
            expect(result.data?.limit).toBe(20);
        });

        it('should accept valid status', () => {
            const result = reservationListQuerySchema.safeParse({ status: 'CONFIRMED' });
            expect(result.success).toBe(true);
            expect(result.data?.status).toBe('CONFIRMED');
        });

        it('should reject invalid status', () => {
            const result = reservationListQuerySchema.safeParse({ status: 'INVALID_STATUS' });
            expect(result.success).toBe(false);
        });

        it('should accept valid guestId UUID', () => {
            const result = reservationListQuerySchema.safeParse({ guestId: '550e8400-e29b-41d4-a716-446655440000' });
            expect(result.success).toBe(true);
        });

        it('should accept search string', () => {
            const result = reservationListQuerySchema.safeParse({ search: 'john' });
            expect(result.success).toBe(true);
            expect(result.data?.search).toBe('john');
        });

        it('should reject limit exceeding 100', () => {
            const result = reservationListQuerySchema.safeParse({ limit: '200' });
            expect(result.success).toBe(false);
        });

        it('should reject negative page', () => {
            const result = reservationListQuerySchema.safeParse({ page: '-1' });
            expect(result.success).toBe(false);
        });
    });

    describe('updateReservationSchema', () => {
        it('should accept empty body (all fields optional)', () => {
            const result = updateReservationSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should accept valid totalPrice', () => {
            const result = updateReservationSchema.safeParse({ totalPrice: 100.5 });
            expect(result.success).toBe(true);
        });

        it('should accept valid status', () => {
            const result = updateReservationSchema.safeParse({ status: 'CONFIRMED' });
            expect(result.success).toBe(true);
        });

        it('should reject negative totalPrice', () => {
            const result = updateReservationSchema.safeParse({ totalPrice: -10 });
            expect(result.success).toBe(false);
        });

        it('should reject negative discountAmount', () => {
            const result = updateReservationSchema.safeParse({ discountAmount: -5 });
            expect(result.success).toBe(false);
        });

        it('should accept guest nested update', () => {
            const result = updateReservationSchema.safeParse({
                guest: { firstName: 'John', email: 'john@test.com' },
            });
            expect(result.success).toBe(true);
        });

        it('should reject invalid guest email', () => {
            const result = updateReservationSchema.safeParse({
                guest: { email: 'not-an-email' },
            });
            expect(result.success).toBe(false);
        });

        it('should accept reservationRooms array', () => {
            const result = updateReservationSchema.safeParse({
                reservationRooms: [{ id: '550e8400-e29b-41d4-a716-446655440000', adults: 2 }],
            });
            expect(result.success).toBe(true);
        });

        it('should reject reservationRooms with invalid UUID', () => {
            const result = updateReservationSchema.safeParse({
                reservationRooms: [{ id: 'not-uuid', adults: 2 }],
            });
            expect(result.success).toBe(false);
        });

        it('should accept services array', () => {
            const result = updateReservationSchema.safeParse({
                services: [{ id: '550e8400-e29b-41d4-a716-446655440000', serviceName: 'Spa', quantity: 1, unitPrice: 50, totalPrice: 50 }],
            });
            expect(result.success).toBe(true);
        });

        it('should accept cancelledAt as ISO datetime', () => {
            const result = updateReservationSchema.safeParse({
                cancelledAt: '2026-01-01T00:00:00.000Z',
            });
            expect(result.success).toBe(true);
        });

        it('should reject invalid cancelledAt format', () => {
            const result = updateReservationSchema.safeParse({
                cancelledAt: 'not-a-date',
            });
            expect(result.success).toBe(false);
        });

        it('should accept specialRequests', () => {
            const result = updateReservationSchema.safeParse({
                specialRequests: 'Late check-in please',
            });
            expect(result.success).toBe(true);
        });

        it('should reject specialRequests over 1000 chars', () => {
            const result = updateReservationSchema.safeParse({
                specialRequests: 'a'.repeat(1001),
            });
            expect(result.success).toBe(false);
        });
    });

    describe('updateReservationStatusSchema', () => {
        it('should accept valid status', () => {
            const result = updateReservationStatusSchema.safeParse({ status: 'CONFIRMED' });
            expect(result.success).toBe(true);
        });

        it('should accept CANCELLED with cancellationReason', () => {
            const result = updateReservationStatusSchema.safeParse({
                status: 'CANCELLED',
                cancellationReason: 'Guest request',
            });
            expect(result.success).toBe(true);
        });

        it('should accept CANCELLED with cancelledByUserId', () => {
            const result = updateReservationStatusSchema.safeParse({
                status: 'CANCELLED',
                cancellationReason: 'Guest request',
                cancelledByUserId: '550e8400-e29b-41d4-a716-446655440000',
            });
            expect(result.success).toBe(true);
        });

        it('should accept all valid statuses', () => {
            const statuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW', 'REFUNDED'];
            for (const status of statuses) {
                const result = updateReservationStatusSchema.safeParse({ status });
                expect(result.success).toBe(true);
            }
        });

        it('should reject invalid status', () => {
            const result = updateReservationStatusSchema.safeParse({ status: 'INVALID' });
            expect(result.success).toBe(false);
        });

        it('should accept cancelledAt', () => {
            const result = updateReservationStatusSchema.safeParse({
                status: 'CANCELLED',
                cancelledAt: '2026-01-01T00:00:00.000Z',
            });
            expect(result.success).toBe(true);
        });

        it('should reject cancellationReason over 500 chars', () => {
            const result = updateReservationStatusSchema.safeParse({
                status: 'CANCELLED',
                cancellationReason: 'a'.repeat(501),
            });
            expect(result.success).toBe(false);
        });
    });
});
