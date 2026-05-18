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

export interface OrganizerInfo {
    name?: string;
    phone?: string;
    email?: string;
}

export interface CreateEventInput {
    hotelId: string;
    hallId?: string | null;
    title: string;
    type: EventType;
    description?: string | null;
    eventStatus?: EventStatus;
    startDate: Date;
    endDate: Date;
    capacity: number;
    ticketPrice: number;
    thumbnail?: string | null;
    gallery?: string[];
    organizerInfo?: OrganizerInfo;
    createdBy?: string | null;
}

export interface UpdateEventInput {
    hotelId?: string;
    hallId?: string | null;
    title?: string;
    type?: EventType;
    description?: string | null;
    eventStatus?: EventStatus;
    startDate?: Date;
    endDate?: Date;
    capacity?: number;
    ticketPrice?: number;
    thumbnail?: string | null;
    gallery?: string[];
    organizerInfo?: OrganizerInfo;
}

export interface EventListQuery {
    hotelId?: string;
    status?: EventStatus;
    type?: EventType;
    live?: boolean;
}
