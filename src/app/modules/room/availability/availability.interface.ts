export enum RoomAvailStatus {
    AVAILABLE = 'AVAILABLE',
    BOOKED = 'BOOKED',
    BLOCKED = 'BLOCKED',
    MAINTENANCE = 'MAINTENANCE',
}

export interface CreateRoomAvailabilityInput {
    roomId: string;
    date: Date;
    status: RoomAvailStatus;
    priceOverride?: number | null;
    reason?: string | null;
}

export interface UpdateRoomAvailabilityInput {
    roomId?: string;
    date?: Date;
    status?: RoomAvailStatus;
    priceOverride?: number | null;
    reason?: string | null;
}

export interface RoomAvailabilityListQuery {
    roomId?: string;
    status?: RoomAvailStatus;
}
