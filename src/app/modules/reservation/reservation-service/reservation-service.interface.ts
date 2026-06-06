// ─── Reservation Service Interfaces ───────────────────────────────────────────────

export interface ReservationServiceListQuery {
    page?: number;
    limit?: number;
    search?: string;
    reservationId?: string;
    serviceId?: string;
}

export interface CreateReservationServiceInput {
    reservationId: string;
    serviceId?: string;
    serviceName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface UpdateReservationServiceInput {
    serviceId?: string;
    serviceName?: string;
    quantity?: number;
    unitPrice?: number;
    totalPrice?: number;
}
