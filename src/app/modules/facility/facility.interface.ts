export interface CreateFacilityInput {
    name: string;
}

export interface UpdateFacilityInput {
    name?: string;
}

export interface FacilityListQuery {
    search?: string;
}
