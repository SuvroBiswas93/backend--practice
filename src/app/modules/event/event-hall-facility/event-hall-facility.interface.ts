export interface CreateEventHallFacilityInput {
    hallId: string;
    facilityId: string;
}

export interface EventHallFacilityListQuery {
    hallId?: string;
    facilityId?: string;
}
