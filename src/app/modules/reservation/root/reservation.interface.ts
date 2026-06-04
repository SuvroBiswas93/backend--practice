// ─── Reservation Interfaces ───────────────────────────────────────────────────

export interface ReservationListQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    guestId?: string;
}

export interface UpdateReservationInput {
    guestCount?: number;
    discountAmount?: number;
    specialRequests?: string;
    subtotal?: number;
    couponCodeId?: string;
    totalPrice?: number;
    status?: string;
    paymentType?: string;
    cancelledAt?: string;
    cancelledByUserId?: string;
    cancellationReason?: string;
    currencyId?: string;
}

export interface UpdateReservationStatusInput {
    status: string;
    cancelledAt?: string;
    cancelledByUserId?: string;
    cancellationReason?: string;
}
