// Represents the availability status of a room
export enum Status {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

// Supported bed configurations for rooms
export enum BedType {
    SINGLE = 'SINGLE',
    DOUBLE = 'DOUBLE',
    QUEEN = 'QUEEN',
    KING = 'KING',
    TWIN = 'TWIN',
    FAMILY = 'FAMILY',
    SUITE = 'SUITE',
}

// Full room entity — matches the Prisma Room model structure
export interface Room {
    id: string;
    hotelId: string;
    slug: string;           // URL-friendly identifier derived from name
    name: string;

    // Text content
    description: string | null;
    shortDescription: string | null;

    // Pricing
    pricePerNight: number;
    cleaningFee: number | null;
    serviceFee: number | null;

    // Capacity
    maxGuests: number;
    maxAdults: number;
    maxChildren: number;

    // Stay restrictions
    minStay: number;
    maxStay: number;

    // Physical attributes
    sizeSqm: number | null;

    // Check-in/out policy
    checkInTime: string | null;
    checkOutTime: string | null;

    // Bed configuration
    bedType: BedType;
    bedCount: number;

    // Media & features
    amenities: string[];
    photos: string[];

    // Status & ordering
    isActive: boolean;
    status: Status;
    sortOrder: number;       // Controls display order in listings

    // Timestamps
    createdAt: string;
    updatedAt: string;
}

// Fields required when creating a new room
export interface CreateRoomInput {
    name: string;

    description?: string;
    shortDescription?: string;

    pricePerNight: number;

    cleaningFee?: number | null;
    serviceFee?: number | null;

    maxGuests: number;
    maxAdults: number;
    maxChildren: number;

    sizeSqm?: number | null;

    bedType?: BedType | null;

    bedCount: number;

    amenities?: string[];
    photos?: string[];
}

// Fields accepted when updating a room (all optional)
export interface UpdateRoomInput
    extends Partial<CreateRoomInput> {
    isActive?: boolean;
    sortOrder?: number;
}

// Lightweight room shape used for list views (avoids loading heavy fields)
export interface RoomListItem {
    id: string;
    name: string;
    slug: string;
    pricePerNight: number;
    bedType: BedType | null;
    maxGuests: number;
    photos: string[];
    status: Status;
    sortOrder: number;
}
