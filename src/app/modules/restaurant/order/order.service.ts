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

        const lineTotal = Number(menuItem.price) * item.quantity;
        return {
            menuItemId: item.menuItemId,
            itemNameSnapshot: menuItem.name,
            unitPriceSnapshot: menuItem.price,
            quantity: item.quantity,
            lineTotal,
            notes: item.notes ?? null,
        };
    });

    const subtotalAmount = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const taxAmount = 0;
    const totalAmount = subtotalAmount + taxAmount;

    return prisma.restaurantOrder.create({
        data: {
            outletId: data.outletId,
            orderNumber: generateOrderNumber(),
            tableId: data.tableId ?? null,
            roomId: data.roomId ?? null,
            orderType: (data.orderType as any) ?? 'DINE_IN',
            status: 'PLACED',
            subtotalAmount,
            taxAmount,
            discountAmount: 0,
            serviceChargeAmount: 0,
            totalAmount,
            notes: data.notes ?? null,
            placedAt: new Date(),
            createdByUserId,
            orderItems: {
                create: orderItems,
            },
            kitchenTickets: {
                create: {
                    status: 'PENDING',
                },
            },
        },
        include: {
            orderItems: true,
            kitchenTickets: true,
        },
    });
};

export const getOrdersByOutlet = async (outletId: string) => {
    return prisma.restaurantOrder.findMany({
        where: { outletId },
        include: {
            orderItems: true,
            kitchenTickets: true,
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
            kitchenTickets: true,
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

// --- Kitchen Tickets ---

export const getKitchenTickets = async (outletId: string) => {
    return prisma.kitchenTicket.findMany({
        where: { order: { outletId } },
        include: {
            order: {
                select: {
                    orderNumber: true,
                    orderType: true,
                    table: { select: { tableNumber: true } },
                    orderItems: { select: { itemNameSnapshot: true, quantity: true, status: true } },
                },
            },
            assignedChef: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
};

export const updateKitchenTicketStatus = async (ticketId: string, data: UpdateKitchenTicketStatusInput) => {
    const ticket = await prisma.kitchenTicket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new Error('Kitchen ticket not found');

    return prisma.kitchenTicket.update({
        where: { id: ticketId },
        data: {
            status: data.status as any,
            ...(data.status === 'COOKING' && { startedAt: new Date() }),
            ...(data.status === 'READY' && { readyAt: new Date() }),
            ...(data.assignedChefUserId !== undefined && { assignedChefUserId: data.assignedChefUserId }),
        },
    });
};
