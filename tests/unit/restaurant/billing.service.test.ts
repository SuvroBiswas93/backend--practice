const mockPrisma = {
    restaurantOrder: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
    },
    restaurantInvoice: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    restaurantPayment: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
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
    createInvoice,
    getInvoices,
    getInvoicesByOrder,
    getInvoiceById,
    createPayment,
    updatePayment,
} = require('../../../src/app/modules/restaurant/billing/billing.service');

describe('Billing Service', () => {
    const hotelId = 'hotel-001';
    const invoiceId = '11111111-1111-4111-8111-111111111111';
    const orderId = '22222222-2222-4222-8222-222222222222';
    const paymentId = '33333333-3333-4333-8333-333333333333';
    const createdByUserId = 'user-001';
    const mockOrder = {
        id: orderId,
        hotelId,
        orderNumber: 'ORD-260613-ABCD',
        orderItems: [
            { id: 'oi-1', quantity: 2, unitPrice: 10, menuItem: { price: 10 } },
            { id: 'oi-2', quantity: 1, unitPrice: 25, menuItem: { price: 25 } },
        ],
    };
    const mockInvoice = {
        id: invoiceId,
        orderId,
        invoiceNumber: 'INV-260613-ABCD',
        status: 'UNPAID',
        subtotal: 45,
        taxAmount: 0,
        discountAmount: 0,
        totalAmount: 45,
        payments: [],
        createdAt: new Date(),
    };
    const mockPayment = {
        id: paymentId,
        invoiceId,
        paymentMethod: 'CASH',
        amount: 45,
        createdByUserId,
        createdAt: new Date(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // --- Invoice Tests ---
    describe('createInvoice', () => {
        it('creates an invoice for a valid order belonging to hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.findUnique.mockResolvedValue(mockOrder);
            mockPrisma.restaurantInvoice.create.mockResolvedValue(mockInvoice);

            const result = await createInvoice(hotelId, { orderId });

            expect(mockPrisma.restaurantOrder.findFirst).toHaveBeenCalledWith({
                where: { id: orderId, hotelId },
                select: { id: true },
            });
            expect(mockPrisma.restaurantInvoice.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    orderId,
                    status: 'UNPAID',
                    subtotal: 45,
                    totalAmount: 45,
                }),
            });
            expect(result.invoiceNumber).toMatch(/^INV-/);
        });

        it('calculates subtotal from order items', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.findUnique.mockResolvedValue(mockOrder);
            mockPrisma.restaurantInvoice.create.mockResolvedValue(mockInvoice);

            await createInvoice(hotelId, { orderId });

            // 2*10 + 1*25 = 45
            expect(mockPrisma.restaurantInvoice.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ subtotal: 45, totalAmount: 45 }),
                }),
            );
        });

        it('throws when order not found for hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue(null);

            await expect(createInvoice(hotelId, { orderId: 'nonexistent' })).rejects.toThrow('Order not found');
        });
    });

    describe('getInvoices', () => {
        it('returns all invoices for hotel when no filters', async () => {
            mockPrisma.restaurantInvoice.findMany.mockResolvedValue([mockInvoice]);

            const result = await getInvoices(hotelId, {});

            expect(mockPrisma.restaurantInvoice.findMany).toHaveBeenCalledWith({
                where: { order: { hotelId } },
                include: { payments: true },
                orderBy: { createdAt: 'desc' },
            });
            expect(result).toHaveLength(1);
        });

        it('filters by status', async () => {
            mockPrisma.restaurantInvoice.findMany.mockResolvedValue([mockInvoice]);

            await getInvoices(hotelId, { status: 'PAID' });

            expect(mockPrisma.restaurantInvoice.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: expect.objectContaining({ status: 'PAID' }) }),
            );
        });

        it('filters by date range', async () => {
            mockPrisma.restaurantInvoice.findMany.mockResolvedValue([]);

            await getInvoices(hotelId, { date: '2026-06-13' });

            expect(mockPrisma.restaurantInvoice.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        createdAt: expect.objectContaining({ gte: expect.any(Date), lte: expect.any(Date) }),
                    }),
                }),
            );
        });
    });

    describe('getInvoicesByOrder', () => {
        it('returns invoices for a valid order belonging to hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantInvoice.findMany.mockResolvedValue([mockInvoice]);

            const result = await getInvoicesByOrder(hotelId, orderId);

            expect(mockPrisma.restaurantOrder.findFirst).toHaveBeenCalledWith({
                where: { id: orderId, hotelId },
                select: { id: true },
            });
            expect(mockPrisma.restaurantInvoice.findMany).toHaveBeenCalledWith({
                where: { orderId },
                include: { payments: true },
            });
            expect(result).toHaveLength(1);
        });

        it('throws when order not found for hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue(null);

            await expect(getInvoicesByOrder(hotelId, 'nonexistent')).rejects.toThrow('Order not found');
        });
    });

    describe('getInvoiceById', () => {
        it('returns invoice with full details after hotel check', async () => {
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce({
                id: invoiceId,
                order: { hotelId },
            });
            const fullInvoice = {
                ...mockInvoice,
                order: { orderNumber: 'ORD-001', orderItems: [{ menuItem: { name: 'Salad' } }] },
            };
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce(fullInvoice);

            const result = await getInvoiceById(invoiceId, hotelId);

            expect(result.id).toBe(invoiceId);
        });

        it('throws when invoice not found for hotel', async () => {
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValue(null);

            await expect(getInvoiceById('nonexistent', hotelId)).rejects.toThrow('Invoice not found');
        });
    });

    // --- Payment Tests ---
    describe('createPayment', () => {
        it('creates a payment and marks invoice as PAID when fully paid', async () => {
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce({
                id: invoiceId,
                order: { hotelId },
            });
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce(mockInvoice);
            mockPrisma.restaurantPayment.create.mockResolvedValue(mockPayment);
            mockPrisma.restaurantInvoice.update.mockResolvedValue({ ...mockInvoice, status: 'PAID' });

            const result = await createPayment(hotelId, createdByUserId, {
                invoiceId,
                paymentMethod: 'CASH',
                amount: '45',
            });

            expect(mockPrisma.restaurantPayment.create).toHaveBeenCalledWith({
                data: {
                    invoiceId,
                    paymentMethod: 'CASH',
                    amount: 45,
                    createdByUserId,
                },
            });
            expect(mockPrisma.restaurantInvoice.update).toHaveBeenCalledWith({
                where: { id: invoiceId },
                data: { status: 'PAID' },
            });
            expect(result.id).toBe(paymentId);
        });

        it('marks invoice as PARTIALLY_PAID when partially paid', async () => {
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce({
                id: invoiceId,
                order: { hotelId },
            });
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce(mockInvoice);
            mockPrisma.restaurantPayment.create.mockResolvedValue({ ...mockPayment, amount: 20 });
            mockPrisma.restaurantInvoice.update.mockResolvedValue({ ...mockInvoice, status: 'PARTIALLY_PAID' });

            await createPayment(hotelId, createdByUserId, {
                invoiceId,
                paymentMethod: 'CARD',
                amount: '20',
            });

            expect(mockPrisma.restaurantInvoice.update).toHaveBeenCalledWith({
                where: { id: invoiceId },
                data: { status: 'PARTIALLY_PAID' },
            });
        });

        it('accounts for existing payments when determining status', async () => {
            const invoiceWithPayments = {
                ...mockInvoice,
                payments: [{ amount: 20 }],
            };
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce({
                id: invoiceId,
                order: { hotelId },
            });
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValueOnce(invoiceWithPayments);
            mockPrisma.restaurantPayment.create.mockResolvedValue({ ...mockPayment, amount: 25 });
            mockPrisma.restaurantInvoice.update.mockResolvedValue({ ...mockInvoice, status: 'PAID' });

            await createPayment(hotelId, createdByUserId, {
                invoiceId,
                paymentMethod: 'CASH',
                amount: '25',
            });

            // 20 existing + 25 new = 45 = totalAmount => PAID
            expect(mockPrisma.restaurantInvoice.update).toHaveBeenCalledWith({
                where: { id: invoiceId },
                data: { status: 'PAID' },
            });
        });

        it('throws when invoice not found for hotel', async () => {
            mockPrisma.restaurantInvoice.findUnique.mockResolvedValue(null);

            await expect(
                createPayment(hotelId, createdByUserId, {
                    invoiceId: 'nonexistent',
                    paymentMethod: 'CASH',
                    amount: '45',
                }),
            ).rejects.toThrow('Invoice not found');
        });
    });

    describe('updatePayment', () => {
        it('updates payment method and amount after hotel check', async () => {
            // First call: assertPaymentBelongsToHotel
            mockPrisma.restaurantPayment.findUnique
                .mockResolvedValueOnce({
                    id: paymentId,
                    invoice: { order: { hotelId } },
                })
                // Second call: actual data fetch with include
                .mockResolvedValueOnce({
                    id: paymentId,
                    invoiceId,
                    invoice: { order: { hotelId }, payments: [{ id: paymentId, amount: 45 }] },
                });
            mockPrisma.restaurantPayment.update.mockResolvedValue({ ...mockPayment, paymentMethod: 'CARD', amount: 30 });
            mockPrisma.restaurantInvoice.update.mockResolvedValue({ ...mockInvoice, status: 'PARTIALLY_PAID' });

            const result = await updatePayment(paymentId, hotelId, {
                paymentMethod: 'CARD',
                amount: '30',
            });

            expect(result.paymentMethod).toBe('CARD');
            expect(result.amount).toBe(30);
        });

        it('recalculates invoice status after payment update', async () => {
            const invoiceWithPayments = {
                id: invoiceId,
                totalAmount: 45,
                payments: [{ id: 'other-payment', amount: 20 }, { id: paymentId, amount: 10 }],
            };
            // First call: assertPaymentBelongsToHotel
            mockPrisma.restaurantPayment.findUnique
                .mockResolvedValueOnce({
                    id: paymentId,
                    invoice: { order: { hotelId } },
                })
                // Second call: actual data fetch with include
                .mockResolvedValueOnce({
                    id: paymentId,
                    invoiceId,
                    invoice: invoiceWithPayments,
                });
            mockPrisma.restaurantPayment.update.mockResolvedValue({ ...mockPayment, amount: 25 });
            mockPrisma.restaurantInvoice.update.mockResolvedValue({ ...mockInvoice, status: 'PAID' });

            await updatePayment(paymentId, hotelId, { amount: '25' });

            // other: 20, updated: 25 => total 45 = invoiceTotal => PAID
            expect(mockPrisma.restaurantInvoice.update).toHaveBeenCalledWith({
                where: { id: invoiceId },
                data: { status: 'PAID' },
            });
        });

        it('throws when payment not found for hotel', async () => {
            mockPrisma.restaurantPayment.findUnique.mockResolvedValue(null);

            await expect(updatePayment('nonexistent', hotelId, { amount: '10' })).rejects.toThrow('Payment not found');
        });
    });
});
