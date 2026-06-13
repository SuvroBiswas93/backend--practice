const mockPrisma = {
    menuItem: {
        findMany: jest.fn(),
    },
    restaurantOrder: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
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

const { createOrder, getOrders, getOrderById, updateOrderStatus } = require('../../../src/app/modules/restaurant/order/order.service');

describe('Order Service', () => {
    const hotelId = 'hotel-001';
    const orderId = '11111111-1111-4111-8111-111111111111';
    const tableId = '22222222-2222-4222-8222-222222222222';
    const menuItemId = '33333333-3333-4333-8333-333333333333';
    const createdByUserId = 'user-001';
    const mockOrder = {
        id: orderId,
        hotelId,
        orderNumber: 'ORD-260613-ABCD',
        tableId,
        roomId: null,
        orderType: 'DINE_IN',
        status: 'PLACED',
        placedAt: new Date(),
        createdByUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
        orderItems: [],
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createOrder', () => {
        it('creates an order with hotelId and valid menu items', async () => {
            const menuItems = [{ id: menuItemId, price: 12.99 }];
            mockPrisma.menuItem.findMany.mockResolvedValue(menuItems);
            mockPrisma.restaurantOrder.create.mockResolvedValue({
                ...mockOrder,
                orderItems: [{ menuItemId, unitPrice: 12.99, quantity: 2 }],
            });

            const result = await createOrder(hotelId, createdByUserId, {
                tableId,
                items: [{ menuItemId, quantity: 2 }],
            });

            expect(mockPrisma.menuItem.findMany).toHaveBeenCalledWith({
                where: { id: { in: [menuItemId] }, hotelId },
            });
            expect(mockPrisma.restaurantOrder.create).toHaveBeenCalled();
            expect(result.orderItems).toHaveLength(1);
        });

        it('throws when a menu item is not found', async () => {
            mockPrisma.menuItem.findMany.mockResolvedValue([]);

            await expect(
                createOrder(hotelId, createdByUserId, {
                    tableId,
                    items: [{ menuItemId: 'nonexistent', quantity: 1 }],
                }),
            ).rejects.toThrow('Menu item nonexistent not found');
        });

        it('creates an order with roomId', async () => {
            mockPrisma.menuItem.findMany.mockResolvedValue([{ id: menuItemId, price: 10 }]);
            mockPrisma.restaurantOrder.create.mockResolvedValue({ ...mockOrder, roomId: 'room-1' });

            await createOrder(hotelId, createdByUserId, {
                roomId: 'room-1',
                items: [{ menuItemId, quantity: 1 }],
            });

            expect(mockPrisma.restaurantOrder.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ roomId: 'room-1', tableId: null, hotelId }),
                }),
            );
        });

        it('defaults orderType to DINE_IN when not provided', async () => {
            mockPrisma.menuItem.findMany.mockResolvedValue([{ id: menuItemId, price: 10 }]);
            mockPrisma.restaurantOrder.create.mockResolvedValue(mockOrder);

            await createOrder(hotelId, createdByUserId, {
                items: [{ menuItemId, quantity: 1 }],
            });

            expect(mockPrisma.restaurantOrder.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ orderType: 'DINE_IN', hotelId }),
                }),
            );
        });
    });

    describe('getOrders', () => {
        it('returns orders filtered by hotelId with order items and table info', async () => {
            mockPrisma.restaurantOrder.findMany.mockResolvedValue([mockOrder]);

            const result = await getOrders(hotelId);

            expect(mockPrisma.restaurantOrder.findMany).toHaveBeenCalledWith({
                where: { hotelId },
                include: {
                    orderItems: true,
                    table: { select: { id: true, tableNumber: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            expect(result).toHaveLength(1);
        });

        it('returns empty array when no orders exist', async () => {
            mockPrisma.restaurantOrder.findMany.mockResolvedValue([]);

            const result = await getOrders(hotelId);

            expect(result).toHaveLength(0);
        });
    });

    describe('getOrderById', () => {
        it('returns order with full details after hotel check', async () => {
            const fullOrder = {
                ...mockOrder,
                orderItems: [{ id: 'oi-1', menuItem: { id: menuItemId, name: 'Salad' } }],
                table: { id: tableId, tableNumber: 'T1' },
                invoices: [],
            };
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.findUnique.mockResolvedValue(fullOrder);

            const result = await getOrderById(orderId, hotelId);

            expect(mockPrisma.restaurantOrder.findFirst).toHaveBeenCalledWith({
                where: { id: orderId, hotelId },
                select: { id: true },
            });
            expect(result.id).toBe(orderId);
        });

        it('throws when order not found for hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue(null);

            await expect(getOrderById('nonexistent', hotelId)).rejects.toThrow('Order not found');
        });
    });

    describe('updateOrderStatus', () => {
        it('updates order status after hotel check', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.update.mockResolvedValue({ ...mockOrder, status: 'PREPARING' });

            const result = await updateOrderStatus(orderId, hotelId, { status: 'PREPARING' });

            expect(mockPrisma.restaurantOrder.findFirst).toHaveBeenCalledWith({
                where: { id: orderId, hotelId },
                select: { id: true },
            });
            expect(result.status).toBe('PREPARING');
        });

        it('sets closedAt when status is CLOSED', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.update.mockResolvedValue({ ...mockOrder, status: 'CLOSED', closedAt: new Date() });

            await updateOrderStatus(orderId, hotelId, { status: 'CLOSED' });

            expect(mockPrisma.restaurantOrder.update).toHaveBeenCalledWith({
                where: { id: orderId },
                data: expect.objectContaining({
                    status: 'CLOSED',
                    closedAt: expect.any(Date),
                }),
            });
        });

        it('does not set closedAt for non-CLOSED statuses', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue({ id: orderId });
            mockPrisma.restaurantOrder.update.mockResolvedValue({ ...mockOrder, status: 'PREPARING' });

            await updateOrderStatus(orderId, hotelId, { status: 'PREPARING' });

            expect(mockPrisma.restaurantOrder.update).toHaveBeenCalledWith({
                where: { id: orderId },
                data: { status: 'PREPARING' },
            });
        });

        it('throws when order not found for hotel', async () => {
            mockPrisma.restaurantOrder.findFirst.mockResolvedValue(null);

            await expect(updateOrderStatus('nonexistent', hotelId, { status: 'CLOSED' })).rejects.toThrow('Order not found');
            expect(mockPrisma.restaurantOrder.update).not.toHaveBeenCalled();
        });
    });
});
