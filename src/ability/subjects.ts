import { subject } from '@casl/ability';

export const Subjects = Object.assign((type: string, object: Record<string, any>) => subject(type, object), {
    All: 'all',
    Hotel: 'Hotel',
    Room: 'Room',
    Booking: 'Booking',
    User: 'User',
    Staff: 'Staff',
    Theme: 'Theme',
    Coupon: 'Coupon',
    Analytics: 'Analytics',
    Media: 'Media',
    Settings: 'Settings',
    Subscription: 'Subscription',
    Domain: 'Domain',
    AuditLog: 'AuditLog',
} as const);
