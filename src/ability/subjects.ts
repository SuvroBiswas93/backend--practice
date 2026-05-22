import { subject } from '@casl/ability';

export const Subjects = Object.assign(
    (type: string, object: Record<string, any>) => subject(type, object),
    {
        All: 'all' as const,
        Hotel: 'Hotel' as const,
        Room: 'Room' as const,
        Booking: 'Booking' as const,
        User: 'User' as const,
        Staff: 'Staff' as const,
        Theme: 'Theme' as const,
        Coupon: 'Coupon' as const,
        Analytics: 'Analytics' as const,
        Media: 'Media' as const,
        Settings: 'Settings' as const,
        Subscription: 'Subscription' as const,
        Domain: 'Domain' as const,
        AuditLog: 'AuditLog' as const,
    }
);
