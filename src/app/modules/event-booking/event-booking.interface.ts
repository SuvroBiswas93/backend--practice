export enum BookingStatusEnum {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
}

export enum PaymentStatusEnum {
    PENDING = 'PENDING',
    PAID = 'PAID',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
    PARTIALLY_PAID = 'PARTIALLY_PAID',
}

export interface OrganizerInfo {
    name?: string;
    phone?: string;
    email?: string;
}

export interface CreateEventBookingInput {
    userId: string;
    eventId: string;
    seats: number;
}

export interface UpdateEventBookingInput {
    paymentStatus?: PaymentStatusEnum;
    bookingStatus?: BookingStatusEnum;
    paymentRef?: string | null;
}

export interface EventBookingListQuery {
    eventId?: string;
    hotelId?: string;
    paymentStatus?: PaymentStatusEnum;
    bookingStatus?: BookingStatusEnum;
    page?: number;
    limit?: number;
}

export interface PaginationMetadata {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedEventBookingResponse {
    data: any[];
    metadata: PaginationMetadata;
}
