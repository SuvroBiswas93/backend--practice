// ─── Reservation Interfaces ───────────────────────────────────────────────────

export interface ReservationListQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    guestId?: string;
}

export interface UpdateReservationInput {
    roomId?: string;
    guestId?: string;
    childrenId?: string;
    guestCount?: number;
    discountAmount?: number;
    specialRequests?: string;
    subtotal?: number;
    couponCodeId?: string;
    totalPrice?: number;
    status?: string;
    paymentId?: string;
    paymentType?: string;
    cancelledAt?: string;
    currencyId?: string;
    cancelledByUserId?: string;
    cancellationReason?: string;
}

export interface UpdateReservationStatusInput {
    status: string;
    cancelledAt?: string;
    cancelledByUserId?: string;
    cancellationReason?: string;
}
