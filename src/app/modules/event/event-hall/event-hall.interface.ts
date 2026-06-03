import { EventType } from '@/app/modules/event/root/event.interface';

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
    capacity: number;
    supportedEventTypes: EventType[];
    facilities?: string[];
    images?: string[];
    priceName: string;
    priceType: EventHallPriceType;
    pricing: EventHallPricing;
    availabilityDate: Date;
    availabilityStatus?: EventHallAvailabilityStatus;
}

export interface UpdateEventHallInput {
    hotelId?: string;
    name?: string;
    capacity?: number;
    supportedEventTypes?: EventType[];
    facilities?: string[];
    images?: string[];
    priceName?: string;
    priceType?: EventHallPriceType;
    pricing?: EventHallPricing;
    availabilityDate?: Date;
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
