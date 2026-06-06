import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';

export { BookingStatus, PaymentStatus };

export interface CreateEventBookingInput {
    userId: string;
    eventId: string;
    seats: number;
}

export interface UpdateEventBookingInput {
    paymentStatus?: PaymentStatus;
    bookingStatus?: BookingStatus;
    paymentRef?: string | null;
}

export interface EventBookingListQuery {
    eventId?: string;
    hotelId?: string;
    paymentStatus?: PaymentStatus;
    bookingStatus?: BookingStatus;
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
