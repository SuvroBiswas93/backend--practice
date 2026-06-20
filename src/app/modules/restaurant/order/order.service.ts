import { prisma } from '@/lib/prisma';
import { AppError } from '@utils';
import type { CreateOrderInput, UpdateOrderStatusInput, UpdateOrderItemStatusInput } from './order.interface';

const generateOrderNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `ORD-${datePart}-${randomPart}`;
};

const assertOrderBelongsToHotel = async (orderId: string, hotelId: string | null) => {
    if (!hotelId) {
        const order = await prisma.restaurantOrder.findUnique({
            where: { id: orderId },
            select: { id: true },
        });
        if (!order) {
            throw new AppError(404, 'Order not found');
        }
        return order;
    }

    const order = await prisma.restaurantOrder.findFirst({
        where: { id: orderId, hotelId },
        select: { id: true },
    });
    if (!order) {
        throw new AppError(404, 'Order not found');
    }
    return order;
};

export const createOrder = async (hotelId: string, createdByUserId: string, data: CreateOrderInput) => {
    const menuItems = await prisma.menuItem.findMany({
        where: { id: { in: data.items.map((i) => i.menuItemId) }, hotelId },
    });

    const orderItems = data.items.map((item) => {
        const menuItem = menuItems.find((m) => m.id === item.menuItemId);
        if (!menuItem) throw new AppError(404, `Menu item ${item.menuItemId} not found`);

        return {
            menuItemId: item.menuItemId,
            unitPrice: menuItem.price,
            quantity: item.quantity,
        };
    });

    return prisma.restaurantOrder.create({
        data: {
            hotelId,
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

export const getOrders = async (hotelId: string | null) => {
    return prisma.restaurantOrder.findMany({
        where: {
            ...(hotelId && { hotelId }),
        },
        include: {
            orderItems: true,
            table: { select: { id: true, tableNumber: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
};

export const getOrderById = async (orderId: string, hotelId: string | null) => {
    await assertOrderBelongsToHotel(orderId, hotelId);

    return prisma.restaurantOrder.findUnique({
        where: { id: orderId },
        include: {
            orderItems: { include: { menuItem: true } },
            table: true,
            invoices: true,
        },
    });
};

export const updateOrderItemStatus = async (itemId: string, hotelId: string | null, data: UpdateOrderItemStatusInput) => {
    if (hotelId) {
        const item = await prisma.restaurantOrderItem.findFirst({
            where: { id: itemId, order: { hotelId } },
            select: { id: true },
        });
        if (!item) throw new AppError(404, 'Order item not found');
    } else {
        const item = await prisma.restaurantOrderItem.findUnique({
            where: { id: itemId },
            select: { id: true },
        });
        if (!item) throw new AppError(404, 'Order item not found');
    }

    return prisma.restaurantOrderItem.update({
        where: { id: itemId },
        data: { status: data.status as any },
    });
};

export const deleteOrder = async (orderId: string, hotelId: string | null) => {
    await assertOrderBelongsToHotel(orderId, hotelId);

    return prisma.restaurantOrder.delete({
        where: { id: orderId },
    });
};

export const updateOrderStatus = async (orderId: string, hotelId: string | null, data: UpdateOrderStatusInput) => {
    await assertOrderBelongsToHotel(orderId, hotelId);

    return prisma.restaurantOrder.update({
        where: { id: orderId },
        data: {
            status: data.status as any,
            ...(data.status === 'CLOSED' && { closedAt: new Date() }),
        },
    });
};
