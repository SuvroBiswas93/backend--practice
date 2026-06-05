export interface CreateEventTypeInput {
    hotelId: string;
    name: string;
}

export interface UpdateEventTypeInput {
    name?: string;
}

export interface EventTypeListQuery {
    hotelId?: string;
    search?: string;
}
