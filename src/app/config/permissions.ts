export const GLOBAL_PERMISSIONS = [
    // User Management
    'user:create',
    'user:read',
    'user:update',
    'user:delete',

    // Template Management
    'template:create',
    'template:read',
    'template:update',
    'template:delete',

    // Role & Permission Management (RBAC)
    'role:create',
    'role:read',
    'role:update',
    'role:delete',
    'permission:create',
    'permission:read',
    'permission:update',
    'permission:delete',

    // Hotel Management (System Level)
    'hotel:create',
    'hotel:read',
    'hotel:update',
    'hotel:delete',

    // System
    'audit:read',
    'system:config',
] as const;

// Hotel specific permissions for staff
export const HOTEL_PERMISSIONS = {
    RESERVATION: ['reservation:create', 'reservation:read', 'reservation:update', 'reservation:delete', 'reservation:checkin', 'reservation:checkout'],
    ROOM: ['room:read', 'room:update', 'room:status:update', 'room:rate:update'],
    GUEST: ['guest:read', 'guest:update', 'guest:history:read'],
    REPORT: ['report:read', 'report:finance:read', 'report:occupancy:read'],
    STAFF: ['staff:read', 'staff:shift:manage'],
    VIEWER: ['reservation:read', 'room:read', 'guest:read', 'report:read', 'staff:read'],
} as const;

// Helper: all permissions flat
export const ALL_PERMISSIONS = [...GLOBAL_PERMISSIONS, ...Object.values(HOTEL_PERMISSIONS).flat()];
