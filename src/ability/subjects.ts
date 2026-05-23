import { subject } from '@casl/ability';

const subjectNames = {
    All: 'all',
    Hotel: 'Hotel',
    Room: 'Room',
    Booking: 'Reservation',
    Reservation: 'Reservation',
    EventBooking: 'EventBooking',
    User: 'User',
    Staff: 'StaffMember',
    Theme: 'Theme',
    Coupon: 'CouponCode',
    Analytics: 'HotelAnalytics',
    Media: 'Gallery',
    Settings: 'Settings',
    Subscription: 'Subscription',
    Domain: 'Domain',
    AuditLog: 'AuditLog',
    Event: 'Event',
    EventHall: 'EventHall',
    Facility: 'Facility',
    Gallery: 'Gallery',
} as const;

export type AppSubject = (typeof subjectNames)[keyof typeof subjectNames];

export const Subjects = Object.assign(
    (type: AppSubject, object: Record<string, any>) => subject(type, object),
    subjectNames,
);
