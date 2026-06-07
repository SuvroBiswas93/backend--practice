export enum AvailabilityStatus {
    AVAILABLE = 'AVAILABLE',
    BLOCKED = 'BLOCKED',
    MAINTENANCE = 'MAINTENANCE',
    RESERVED = 'RESERVED',
}

export interface CreateEventHallAvailabilityInput {
    hallId: string;
    startDate: Date;
    endDate: Date;
    status: AvailabilityStatus;
}

export interface UpdateEventHallAvailabilityInput {
    hallId?: string;
    startDate?: Date;
    endDate?: Date;
    status?: AvailabilityStatus;
}

export interface EventHallAvailabilityListQuery {
    hallId?: string;
    status?: AvailabilityStatus;
}
