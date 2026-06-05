export interface CreateReservationInput {
    tableId?: string | null;
    customerName: string;
    phone: string;
    reservationTime: string;
    guestCount: number;
}

export interface UpdateReservationInput {
    tableId?: string | null;
    customerName?: string;
    phone?: string;
    reservationTime?: string;
    guestCount?: number;
    status?: string;
}
