// ─── Availability Module Interfaces ───────────────────────────────────────────
// Aligned with the actual Prisma schema:
//   Availability : roomId, date, isBlocked, blockedBy, reason, priceOverride
//   Room         : id, hotelId, slug, name, pricePerNight, amenities, photos ...
//   Booking      : roomId, hotelId, checkIn, checkOut, status (BookingStatus enum)

// ─── Re-export Booking Status enum values ─────────────────────────────────────

export type BookingStatus =
    | 'PENDING'
    | 'CONFIRMED'
    | 'CHECKED_IN'
    | 'CHECKED_OUT'
    | 'CANCELLED'
    | 'NO_SHOW'
    | 'REFUNDED';

// ─── Search / Query Input Types ───────────────────────────────────────────────

export interface SearchAvailabilityInput {
    checkIn: Date;
    checkOut: Date;
    adults: number;
    children: number;
    rooms: number;          // how many rooms requested
    promoCode?: string;
}

export interface CalendarQueryInput {
    year: number;
    month: number;          // 1-12
    roomId?: string;        // optional filter by room
}

export interface RoomAvailabilityQueryInput {
    checkIn: Date;
    checkOut: Date;
}

// ─── Room Photo ───────────────────────────────────────────────────────────────

export interface RoomPhotoItem {
    id: string;
    url: string;
    thumbnailUrl: string | null;
    caption: string | null;
    sortOrder: number;
}

// ─── Availability Block (from Prisma Availability model) ─────────────────────

export interface AvailabilityBlock {
    id: string;
    roomId: string;
    date: Date;
    isBlocked: boolean;
    blockedBy: string | null;   // userId or 'system'
    reason: string | null;
    priceOverride: number | null;
}

// ─── Computed Pricing ─────────────────────────────────────────────────────────

export interface PricingInfo {
    pricePerNight: number;
    cleaningFee: number | null;
    serviceFee: number | null;
    discountAmount: number;
    totalPrice: number;
    currency: string;
    totalNights: number;
    requestedRooms: number;
}

// ─── Available Room (returned from search) ────────────────────────────────────

export interface AvailableRoom {
    id: string;
    hotelId: string;
    slug: string;
    name: string;
    description: string | null;
    shortDescription: string | null;
    maxGuests: number;
    maxAdults: number;
    maxChildren: number;
    sizeSqm: number | null;
    bedType: string | null;
    bedCount: number;
    amenities: string[];
    photos: RoomPhotoItem[];
    isActive: boolean;
    pricing: PricingInfo;
}


// ─── Daily Availability (for a specific room over a date range) ───────────────

export interface DailyAvailabilityEntry {
    date: string;               // ISO date: "YYYY-MM-DD"
    available: boolean;
    isBlocked: boolean;
    isBooked: boolean;
    priceOverride: number | null;
    reason: string | null;
}

// ─── Calendar Entry (hotel dashboard view) ────────────────────────────────────

export interface CalendarDayEntry {
    roomId: string;
    roomName: string;
    isBlocked: boolean;
    isBooked: boolean;
    priceOverride: number | null;
    reason: string | null;
    blockedBy: string | null;
}

export interface CalendarData {
    [dateKey: string]: CalendarDayEntry[];   // key: "YYYY-MM-DD"
}

// ─── Block / Unblock Inputs ──────────────────────────────────────────────────

export interface BlockDatesInput {
    roomId: string;
    dates: Date[];
    blockedBy: string;
    reason?: string;
}

export interface UnblockDatesInput {
    roomId: string;
    dates: Date[];
}

// ─── Price Override Input ─────────────────────────────────────────────────────

export interface SetDatePriceInput {
    roomId: string;
    date: Date;
    priceOverride: number | null;
}

// ─── Availability Check Result ─────────────────────────────────────────────────

export interface AvailabilityCheckResult {
    isAvailable: boolean;
    totalNights: number;
    blockedDates: string[];     // "YYYY-MM-DD"
    bookedDates: string[];      // "YYYY-MM-DD"
}

// ─── Inventory Lock Result (internal — used inside booking $transaction) ───────

export interface InventoryLockResult {
    roomId: string;
    dates: string[];            // the exact date rows locked
    pricePerNight: number;
}
