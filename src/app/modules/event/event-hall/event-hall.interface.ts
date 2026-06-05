import { EventTypeV } from '@/generated/prisma/enums';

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
    location?: string;
    capacity?: number;
    supportedEventTypes: EventTypeV[];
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
    location?: string;
    capacity?: number;
    supportedEventTypes?: EventTypeV[];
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
    supportedEventType?: EventTypeV;
}

export interface EventHallAvailabilityQuery {
    startDate: Date;
    endDate: Date;
}
