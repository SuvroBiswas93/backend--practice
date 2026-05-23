export enum FacilityType {
    SWIMMING_POOL = 'SWIMMING_POOL',
    GYM = 'GYM',
    SPA = 'SPA',
    SAUNA = 'SAUNA',
    ROOFTOP_LOUNGE = 'ROOFTOP_LOUNGE',
    TENNIS_COURT = 'TENNIS_COURT',
    RESTAURANT = 'RESTAURANT',
    BAR = 'BAR',
    CONFERENCE_ROOM = 'CONFERENCE_ROOM',
    BUSINESS_CENTER = 'BUSINESS_CENTER',
    GARDEN = 'GARDEN',
    PARKING = 'PARKING',
    CONCIERGE = 'CONCIERGE',
    OTHER = 'OTHER',
}

export enum PricingType {
    FREE = 'FREE',
    PER_HOUR = 'PER_HOUR',
    PER_SLOT = 'PER_SLOT',
    PER_DAY = 'PER_DAY',
}

export enum FacilityAvailabilityStatus {
    AVAILABLE = 'AVAILABLE',
    MAINTENANCE = 'MAINTENANCE',
    CLOSED = 'CLOSED',
}

export interface FacilityPricing {
    priceType: PricingType;
    amount: number;
}

export interface OpeningHours {
    days: string[];
    open: string;
    close: string;
}

export interface CreateFacilityInput {
    hotelId: string;
    type: FacilityType;
    title: string;
    description?: string | null;
    images?: string[];
    pricing: FacilityPricing;
    availabilityStatus?: FacilityAvailabilityStatus;
    openingHours?: OpeningHours;
}

export interface UpdateFacilityInput {
    type?: FacilityType;
    title?: string;
    description?: string | null;
    images?: string[];
    pricing?: FacilityPricing;
    availabilityStatus?: FacilityAvailabilityStatus;
    openingHours?: OpeningHours;
}

export interface FacilityListQuery {
    hotelId?: string;
    type?: FacilityType;
    availabilityStatus?: FacilityAvailabilityStatus;
}

export interface FacilityFilterOptions {
    page?: number;
    limit?: number;
    search?: string;
}
