export interface CreateReservationInput {
    outletId: string;
    tableId?: string | null;
    customerName: string;
    phone: string;
    reservationTime: string;
    guestCount: number;
    notes?: string | null;
}

export interface UpdateReservationInput {
    tableId?: string | null;
    customerName?: string;
    phone?: string;
    reservationTime?: string;
    guestCount?: number;
    status?: string;
    notes?: string | null;
}
