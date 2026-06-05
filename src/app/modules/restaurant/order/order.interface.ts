export interface CreateOrderInput {
    tableId?: string | null;
    roomId?: string | null;
    orderType?: string;
    items: CreateOrderItemInput[];
}

export interface CreateOrderItemInput {
    menuItemId: string;
    quantity: number;
}

export interface UpdateOrderStatusInput {
    status: string;
}

export interface UpdateOrderItemStatusInput {
    status: string;
}

export interface UpdateKitchenTicketStatusInput {
    status: string;
    assignedChefUserId?: string | null;
}
