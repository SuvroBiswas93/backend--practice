export interface CreateOrderInput {
    outletId: string;
    tableId?: string | null;
    roomId?: string | null;
    orderType?: string;
    notes?: string | null;
    items: CreateOrderItemInput[];
}

export interface CreateOrderItemInput {
    menuItemId: string;
    quantity: number;
    notes?: string | null;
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
