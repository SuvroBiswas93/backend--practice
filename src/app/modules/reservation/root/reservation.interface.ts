// ─── Reservation Interfaces ───────────────────────────────────────────────────

export interface ReservationListQuery {
    hotelId?: string;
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

    guest?: {
        firstName?: string;
        lastName?: string;
        email?: string;
        phone?: string;
        nationality?: string;
    };
    reservationRooms?: {
        id: string;
        pricePerNight?: number;
        adults?: number;
        children?: number;
    }[];
    children?: {
        id: string;
        childrenCount?: number;
        childrenAge?: number;
    }[];
    currency?: {
        id: string;
        currencyType?: string;
        currency?: string;
    };
    payment?: {
        id: string;
        amount?: number;
        currency?: string;
        status?: string;
    };
    services?: {
        id: string;
        serviceName?: string;
        quantity?: number;
        unitPrice?: number;
        totalPrice?: number;
    }[];
}

export interface UpdateReservationStatusInput {
    status: string;
    cancelledAt?: string;
    cancelledByUserId?: string;
    cancellationReason?: string;
}
