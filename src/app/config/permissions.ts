// hotel module permissions
export const HOTEL_PERMISSIONS = {
    RESERVATION: ['reservation:create', 'reservation:read', 'reservation:update', 'reservation:delete'],
    ROOM: ['room:read', 'room:update', 'room:status:update', 'room:rate:update'],
    GUEST: ['guest:read', 'guest:create', 'guest:update', 'guest:delete'],
    REPORT: ['report:read', 'report:create', 'report:update', 'report:delete'],
    STAFF: ['staff:read', 'staff:create', 'staff:update', 'staff:delete'],
    ROLE: ['role:create', 'role:read', 'role:update', 'role:delete'],
    PERMISSION: ['permission:read'],
    VIEWER: ['reservation:read', 'room:read', 'guest:read', 'report:read', 'staff:read'],
    EVENT: ['event:create', 'event:read', 'event:update', 'event:delete'],
} as const;

// hotel owner permissions (hotel level)
export const HOTEL_OWNER_PERMISSIONS = ['hotel:*', 'reservation:*', 'room:*', 'guest:*', 'report:*', 'staff:*', 'role:*', 'permission:read', 'role:*', 'event:*'] as const;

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

// Helper: all permissions flat
export const ALL_PERMISSIONS = [...GLOBAL_PERMISSIONS, ...Object.values(HOTEL_PERMISSIONS).flat()];
