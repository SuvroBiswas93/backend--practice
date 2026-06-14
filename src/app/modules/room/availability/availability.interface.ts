// mahi — shared types for the room-availability service

// mahi — statuses that count as "unavailable" for a given night
export const BLOCKING_ROOM_STATUSES = ['BOOKED', 'BLOCKED', 'MAINTENANCE'] as const;
export type BlockingRoomStatus = (typeof BLOCKING_ROOM_STATUSES)[number];

// mahi — a normalized night range expressed as YYYY-MM-DD strings
export interface NightRange {
    checkIn: string;
    checkOut: string;
    nights: Date[];
}

// mahi — result for a single room
export interface RoomAvailabilityResult {
    roomId: string;
    available: boolean;
    conflictingDates: string[];
}

// mahi — result for a single room type
export interface RoomTypeAvailabilityResult {
    roomTypeId: string;
    totalRooms: number;
    availableRoomIds: string[];
    conflictingRoomIds: string[];
    available: boolean;
}

// mahi — result for a whole hotel
export interface HotelAvailabilityResult {
    hotelId: string;
    availableRoomIds: string[];
    availableRoomTypeIds: string[];
}
