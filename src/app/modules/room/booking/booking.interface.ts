// ─── Guest-facing reservation types ─────────────────────────────────────────

export type GuestInfo = {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    nationality?: string;
    passportNumber?: string;
};

export type CreateReservationInput = {
    hotelId: string;
    roomId: string;
    checkIn: string;
    checkOut: string;
    guest: GuestInfo;
    guestCount: number;
    specialRequests?: string;
    pricePerNight: number;
    currency: string;
};

export type ReservationCreatedResponse = {
    reservationId: string;
    paymentId: string;
};

export type InitGatewayResponse = {
    url: string;
};
