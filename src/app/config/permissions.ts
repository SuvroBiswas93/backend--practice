// hotel module permissions
export const HOTEL_PERMISSIONS = {
    RESERVATION: ['reservation:create', 'reservation:read', 'reservation:update', 'reservation:delete', 'reservation:checkin', 'reservation:checkout'],
    ROOM: ['room:read', 'room:update', 'room:status:update', 'room:rate:update'],
    GUEST: ['guest:read', 'guest:update', 'guest:history:read'],
    REPORT: ['report:read', 'report:finance:read', 'report:occupancy:read'],
    STAFF: ['staff:read', 'staff:shift:manage'],
    ROLE: ['role:create', 'role:read', 'role:update', 'role:delete'],
    PERMISSION: ['permission:read'],
    VIEWER: ['reservation:read', 'room:read', 'guest:read', 'report:read', 'staff:read'],
} as const;

// hotel owner permissions (hotel level)
export const HOTEL_OWNER_PERMISSIONS = ['reservation:*', 'room:*', 'guest:*', 'report:*', 'staff:*', 'role:*', 'permission:read', 'role:*'] as const;

export const GLOBAL_PERMISSIONS = [
    'user:create',
    'user:read',
    'user:update',
    'user:delete',
    'hotel:create',
    'hotel:read',
    'hotel:update',
    'hotel:delete',
    'role:create',
    'role:read',
    'role:update',
    'role:delete',
    'permission:create',
    'permission:read',
    'permission:update',
    'permission:delete',
] as const;

// Hotel specific permissions for staff
export const HOTEL_PERMISSIONS = {
    RESERVATION: ['reservation:create', 'reservation:read', 'reservation:update', 'reservation:delete', 'reservation:checkin', 'reservation:checkout'],
    ROOM: ['room:read', 'room:update', 'room:status:update', 'room:rate:update'],
    GUEST: ['guest:read', 'guest:update', 'guest:history:read'],
    REPORT: ['report:read', 'report:finance:read', 'report:occupancy:read'],
    STAFF: ['staff:read', 'staff:shift:manage'],

    // ─---Event Module----
    // Root event (create, list, get, update, delete, approve, publish, archive)
    EVENT: ['event:create', 'event:read', 'event:update', 'event:delete', 'event:approve', 'event:publish', 'event:archive'],

    // Event Hall (CRUD + availability check)
    EVENT_HALL: ['event-hall:create', 'event-hall:read', 'event-hall:update', 'event-hall:delete'],

    // Event Hall Availability (CRUD)
    EVENT_HALL_AVAILABILITY: ['event-hall-availability:create', 'event-hall-availability:read', 'event-hall-availability:update', 'event-hall-availability:delete'],

    // Event Hall ↔ Event Type link (create, read, delete)
    EVENT_HALL_EVENT_TYPE: ['event-hall-event-type:create', 'event-hall-event-type:read', 'event-hall-event-type:delete'],

    // Event Hall ↔ Facility link (create, read, delete)
    EVENT_HALL_FACILITY: ['event-hall-facility:create', 'event-hall-facility:read', 'event-hall-facility:delete'],

    // Event Hall Image (CRUD)
    EVENT_HALL_IMAGE: ['event-hall-image:create', 'event-hall-image:read', 'event-hall-image:update', 'event-hall-image:delete'],

    // Event Hall Pricing (CRUD)
    EVENT_HALL_PRICING: ['event-hall-pricing:create', 'event-hall-pricing:read', 'event-hall-pricing:update', 'event-hall-pricing:delete'],

    // Event Booking (create, read, update-payment, cancel, confirm)
    EVENT_BOOKING: ['event-booking:create', 'event-booking:read', 'event-booking:update', 'event-booking:cancel', 'event-booking:confirm'],

    // Event Status (CRUD)
    EVENT_STATUS: ['event-status:create', 'event-status:read', 'event-status:update', 'event-status:delete'],

    // Event Type (CRUD)
    EVENT_TYPE: ['event-type:create', 'event-type:read', 'event-type:update', 'event-type:delete'],

    // Event Gallery (CRUD)
    EVENT_GALLERY: ['event-gallery:create', 'event-gallery:read', 'event-gallery:update', 'event-gallery:delete'],
} as const;

// Helper: all permissions flat
export const ALL_PERMISSIONS = [...GLOBAL_PERMISSIONS, ...Object.values(HOTEL_PERMISSIONS).flat()];
