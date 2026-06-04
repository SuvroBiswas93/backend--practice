export interface CreateEventGalleryInput {
    eventId: string;
    image: string;
}

export interface UpdateEventGalleryInput {
    eventId?: string;
    image?: string;
}

export interface EventGalleryListQuery {
    eventId?: string;
}
