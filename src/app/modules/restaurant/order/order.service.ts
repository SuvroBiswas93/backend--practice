import { prisma } from '@/lib/prisma';
import type { CreateOrderInput, UpdateOrderStatusInput, UpdateOrderItemStatusInput, UpdateKitchenTicketStatusInput } from './order.interface';

const generateOrderNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${datePart}-${randomPart}`;
};

export const createOrder = async (createdByUserId: string, data: CreateOrderInput) => {
    const menuItems = await prisma.menuItem.findMany({
        where: { id: { in: data.items.map((i) => i.menuItemId) } },
    });

    const orderItems = data.items.map((item) => {
        const menuItem = menuItems.find((m) => m.id === item.menuItemId);
        if (!menuItem) throw new Error(`Menu item ${item.menuItemId} not found`);

        return {
            menuItemId: item.menuItemId,
            unitPrice: menuItem.price,
            quantity: item.quantity,
        };
    });

    return prisma.restaurantOrder.create({
        data: {
            orderNumber: generateOrderNumber(),
            tableId: data.tableId ?? null,
            roomId: data.roomId ?? null,
            orderType: (data.orderType as any) ?? 'DINE_IN',
            status: 'PLACED',
            placedAt: new Date(),
            createdByUserId,
            orderItems: {
                create: orderItems,
            },
        },
        include: {
            orderItems: true,
        },
    });
};

export const getOrders = async () => {
    return prisma.restaurantOrder.findMany({
        include: {
            orderItems: true,
            table: { select: { id: true, tableNumber: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
};

export const getOrderById = async (orderId: string) => {
    return prisma.restaurantOrder.findUnique({
        where: { id: orderId },
        include: {
            orderItems: { include: { menuItem: true } },
            table: true,
            invoices: true,
        },
    });
};

export const updateOrderStatus = async (orderId: string, data: UpdateOrderStatusInput) => {
    const order = await prisma.restaurantOrder.findUnique({ where: { id: orderId } });
    if (!order) throw new Error('Order not found');

    return prisma.restaurantOrder.update({
        where: { id: orderId },
        data: {
            status: data.status as any,
            ...(data.status === 'CLOSED' && { closedAt: new Date() }),
        },
    });
};

export const updateOrderItemStatus = async (itemId: string, data: UpdateOrderItemStatusInput) => {
    const item = await prisma.restaurantOrderItem.findUnique({ where: { id: itemId } });
    if (!item) throw new Error('Order item not found');

    return prisma.restaurantOrderItem.update({
        where: { id: itemId },
        data: { status: data.status as any },
    });
};
