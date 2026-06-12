import { FacilityType } from '@/generated/prisma/enums';

export interface CreateFacilityInput {
    hotelId: string;
    name: string;
}

export interface UpdateFacilityInput {
    name?: string;
}

export interface FacilityListQuery {
    hotelId?: string;
}

export interface FacilityFilterOptions {
    page?: number;
    limit?: number;
    search?: string;
}
