import { EventType } from '@modules/event/event.interface';

export enum EventHallAvailabilityStatus {
    AVAILABLE = 'AVAILABLE',
    MAINTENANCE = 'MAINTENANCE',
    CLOSED = 'CLOSED',
}

export interface EventHallPricing {
    basePrice?: number;
    hourlyPrice?: number;
    perDayPrice?: number;
}

export interface CreateEventHallInput {
    hotelId: string;
    name: string;
    capacity: number;
    supportedEventTypes: EventType[];
    facilities?: string[];
    images?: string[];
    pricing?: EventHallPricing;
    availabilityStatus?: EventHallAvailabilityStatus;
}

export interface UpdateEventHallInput {
    hotelId?: string;
    name?: string;
    capacity?: number;
    supportedEventTypes?: EventType[];
    facilities?: string[];
    images?: string[];
    pricing?: EventHallPricing;
    availabilityStatus?: EventHallAvailabilityStatus;
}

export interface EventHallListQuery {
    hotelId?: string;
    availabilityStatus?: EventHallAvailabilityStatus;
    eventType?: EventType;
}

export interface EventHallAvailabilityQuery {
    startDate: Date;
    endDate: Date;
}
