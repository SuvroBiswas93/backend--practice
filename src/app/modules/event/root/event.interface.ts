export enum EventStatusName {
    DRAFT = 'DRAFT',
    PENDING_APPROVAL = 'PENDING_APPROVAL',
    APPROVED = 'APPROVED',
    SCHEDULED = 'SCHEDULED',
    LIVE = 'LIVE',
    COMPLETED = 'COMPLETED',
    ARCHIVED = 'ARCHIVED',
}

export enum EventType {
    WEDDING = 'WEDDING',
    CORPORATE = 'CORPORATE',
    CONCERT = 'CONCERT',
    BIRTHDAY = 'BIRTHDAY',
    CONFERENCE = 'CONFERENCE',
    POOL_PARTY = 'POOL_PARTY',
    LIVE_EVENT = 'LIVE_EVENT',
    OTHER = 'OTHER',
}

export enum EventStatus {
    DRAFT = 'DRAFT',
    PENDING_APPROVAL = 'PENDING_APPROVAL',
    APPROVED = 'APPROVED',
    SCHEDULED = 'SCHEDULED',
    LIVE = 'LIVE',
    COMPLETED = 'COMPLETED',
    ARCHIVED = 'ARCHIVED',
}

export interface CreateEventInput {
    hallId?: string | null;
    title: string;
    typeId: string;
    statusId?: string;
    description?: string | null;
    startDate: Date;
    endDate: Date;
    capacity: number;
    ticketPrice: number;
    thumbnail?: string | null;
    gallery?: string[];
    organizerId?: string | null;
}

export interface UpdateEventInput {
    hallId?: string | null;
    title?: string;
    typeId?: string;
    statusId?: string;
    description?: string | null;
    startDate?: Date;
    endDate?: Date;
    capacity?: number;
    ticketPrice?: number;
    thumbnail?: string | null;
    gallery?: string[];
    organizerId?: string | null;
}

export interface EventListQuery {
    hallId?: string;
    typeId?: string;
    statusId?: string;
    organizerId?: string;
    live?: boolean;
}
