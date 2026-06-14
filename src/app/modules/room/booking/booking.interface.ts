import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';

export { BookingStatus, PaymentStatus };

export interface CreateRoomBookingInput {
    guestId: string;
    roomId: string;
    guestCount: number;
    specialRequests?: string;
    subtotal: number;
    totalPrice: number;
    paymentType: string;
}

export interface UpdateRoomBookingInput {
    paymentStatus?: PaymentStatus;
    bookingStatus?: BookingStatus;
    paymentRef?: string | null;
}

export interface RoomBookingListQuery {
    roomId?: string;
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

export interface PaginatedRoomBookingResponse {
    data: any[];
    metadata: PaginationMetadata;
}
