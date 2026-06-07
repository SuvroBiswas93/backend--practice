export interface CreateEventHallImageInput {
    hallId: string;
    imageUrl: string;
}

export interface UpdateEventHallImageInput {
    hallId?: string;
    imageUrl?: string;
}

export interface EventHallImageListQuery {
    hallId?: string;
}
