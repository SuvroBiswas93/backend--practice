import type { EventType } from '../root/event.interface';

export enum EventHallAvailabilityStatus {
    AVAILABLE = 'AVAILABLE',
    MAINTENANCE = 'MAINTENANCE',
    CLOSED = 'CLOSED',
}

export enum EventHallPriceType {
    FREE = 'FREE',
    PER_HOUR = 'PER_HOUR',
    PER_SLOT = 'PER_SLOT',
    PER_DAY = 'PER_DAY',
}

export type EventTypeV = string;

export interface EventHallPricing {
    basePrice?: number;
    hourlyPrice?: number;
    perDayPrice?: number;
    amount?: number;
    currency?: string;
}

export interface CreateEventHallInput {
    hotelId: string;
    name: string;
    location?: string;
    capacity?: number;
}

export interface UpdateEventHallInput {
    hotelId?: string;
    name?: string;
    location?: string;
    capacity?: number;
}

export interface EventHallListQuery {
    hotelId?: string;
    availabilityStatus?: EventHallAvailabilityStatus;
    supportedEventType?: EventType;
}

export interface EventHallAvailabilityQuery {
    startDate: Date;
    endDate: Date;
}
