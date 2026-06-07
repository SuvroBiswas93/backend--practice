export enum PricingType {
    FREE = 'FREE',
    HOURLY = 'HOURLY',
    HALF_DAY = 'HALF_DAY',
    DAILY = 'DAILY',
    WEEKEND = 'WEEKEND',
    CUSTOM = 'CUSTOM',
}

export interface CreateEventHallPricingInput {
    hallId: string;
    name: string;
    priceType: PricingType;
    amount: number;
}

export interface UpdateEventHallPricingInput {
    hallId?: string;
    name?: string;
    priceType?: PricingType;
    amount?: number;
}

export interface EventHallPricingListQuery {
    hallId?: string;
    priceType?: PricingType;
}
