import { FacilityType } from '../../../generated/prisma/client';

export { FacilityType };

export interface CreateFacilityInput {
    hotelId: string;
    type: FacilityType;
    title: string;
    priceType: string;
    price: number;
}

export interface UpdateFacilityInput {
    type?: FacilityType;
    title?: string;
    priceType?: string;
    price?: number;
}

export interface FacilityListQuery {
    hotelId?: string;
    type?: FacilityType;
}

export interface FacilityFilterOptions {
    page?: number;
    limit?: number;
    search?: string;
}
