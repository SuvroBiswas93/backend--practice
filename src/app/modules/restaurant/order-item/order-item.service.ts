import { prisma } from '@db';
import { AppError } from '@utils';
import type { Prisma } from '@/generated/prisma/client';
import type { CreateOrderItemInput, OrderItemListQuery, UpdateOrderItemInput } from './order-item.interface';

const orderItemSelect = {
    id: true,
    orderId: true,
    menuItemId: true,
    quantity: true,
    unitPrice: true,
    status: true,
    createdAt: true,
    updatedAt: true,
} satisfies Prisma.RestaurantOrderItemSelect;

const assertOrderItemBelongsToHotel = async (id: string, hotelId: string | null) => {
    if (!hotelId) {
        const item = await prisma.restaurantOrderItem.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!item) throw new AppError(404, 'Order item not found');
        return item;
    }

    const item = await prisma.restaurantOrderItem.findFirst({
        where: { id, order: { hotelId } },
        select: orderItemSelect,
    });

    if (!item) {
        throw new AppError(404, 'Order item not found');
    }

    return item;
};

export const createOrderItem = async (hotelId: string, data: CreateOrderItemInput) => {
    const order = await prisma.restaurantOrder.findFirst({
        where: { id: data.orderId, hotelId },
        select: { id: true },
    });
    if (!order) throw new AppError(404, 'Order not found');

    const menuItem = await prisma.menuItem.findFirst({
        where: { id: data.menuItemId, hotelId },
        select: { id: true, price: true },
    });
    if (!menuItem) throw new AppError(404, 'Menu item not found');

    return prisma.restaurantOrderItem.create({
        data: {
            orderId: data.orderId,
            menuItemId: data.menuItemId,
            quantity: data.quantity,
            unitPrice: menuItem.price,
        },
        select: orderItemSelect,
    });
};

export const getOrderItems = async (hotelId: string | null, query: OrderItemListQuery) => {
    return prisma.restaurantOrderItem.findMany({
        where: {
            ...(query.orderId && { orderId: query.orderId }),
            ...(hotelId && { order: { hotelId } }),
        },
        select: orderItemSelect,
        orderBy: { createdAt: 'asc' },
    });
};

export const getOrderItemById = async (id: string, hotelId: string | null) => {
    await assertOrderItemBelongsToHotel(id, hotelId);

    return prisma.restaurantOrderItem.findUnique({
        where: { id },
        select: { ...orderItemSelect, menuItem: { select: { name: true, price: true } } },
    });
};

export const updateOrderItem = async (id: string, hotelId: string | null, data: UpdateOrderItemInput) => {
    await assertOrderItemBelongsToHotel(id, hotelId);

    const updateData: Prisma.RestaurantOrderItemUncheckedUpdateInput = {};

    if (data.menuItemId) {
        const menuItem = await prisma.menuItem.findFirst({
            where: { id: data.menuItemId, ...(hotelId ? { hotelId } : {}) },
            select: { id: true, price: true },
        });
        if (!menuItem) throw new AppError(404, 'Menu item not found');
        updateData.menuItemId = data.menuItemId;
        updateData.unitPrice = menuItem.price;
    }

    if (data.quantity !== undefined) {
        updateData.quantity = data.quantity;
    }

    if (data.status) {
        updateData.status = data.status as any;
    }

    return prisma.restaurantOrderItem.update({
        where: { id },
        data: updateData,
        select: orderItemSelect,
    });
};

export const deleteOrderItem = async (id: string, hotelId: string | null) => {
    await assertOrderItemBelongsToHotel(id, hotelId);

    return prisma.restaurantOrderItem.delete({
        where: { id },
    });
};

export const orderItemService = {
    createOrderItem,
    getOrderItems,
    getOrderItemById,
    updateOrderItem,
    deleteOrderItem,
};
