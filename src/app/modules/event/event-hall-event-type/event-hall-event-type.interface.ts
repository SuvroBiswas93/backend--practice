export interface CreateEventHallEventTypeInput {
    hallId: string;
    typeId: string;
}

export interface EventHallEventTypeListQuery {
    hallId?: string;
    typeId?: string;
}
