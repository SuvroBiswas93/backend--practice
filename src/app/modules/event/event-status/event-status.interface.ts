export interface CreateEventStatusInput {
    hotelId: string;
    name: string;
}

export interface UpdateEventStatusInput {
    name?: string;
}

export interface EventStatusListQuery {
    hotelId?: string;
    search?: string;
}
