export interface CreateOrderItemInput {
    orderId: string;
    menuItemId: string;
    quantity: number;
}

export interface UpdateOrderItemInput {
    menuItemId?: string;
    quantity?: number;
    status?: string;
}

export interface OrderItemListQuery {
    orderId?: string;
}
