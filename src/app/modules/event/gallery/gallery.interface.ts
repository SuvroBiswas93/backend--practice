export interface CreateEventGalleryInput {
    eventId: string;
    imageUrl: string;
}

export interface UpdateEventGalleryInput {
    eventId?: string;
    imageUrl?: string;
}

export interface EventGalleryListQuery {
    eventId?: string;
}
