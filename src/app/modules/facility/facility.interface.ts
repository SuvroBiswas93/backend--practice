export interface CreateFacilityInput {
    hotelId: string;
    name: string;
}

export interface UpdateFacilityInput {
    name?: string;
}

export interface FacilityListQuery {
    hotelId?: string;
    search?: string;
}
