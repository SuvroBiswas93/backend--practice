export enum Status {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

export enum BedType {
    KING = 'KING',
    QUEEN = 'QUEEN',
    TWIN = 'TWIN',
    DOUBLE = 'DOUBLE',
    FAMILY = 'FAMILY',
}

export interface Room {
    id: string;
    hotelId: string;
    slug: string;
    name: string;

    description: string | null;
    shortDescription: string | null;

    pricePerNight: number;
    cleaningFee: number | null;
    serviceFee: number | null;

    maxGuests: number;
    maxAdults: number;
    maxChildren: number;

    minStay: number;
    maxStay: number;

    sizeSqm: number | null;

    checkInTime: string | null;
    checkOutTime: string | null;

    bedType: BedType;

    amenities: string[];
    photos: string[];

    isActive: boolean;
    status: Status;

    sortOrder: number;

    createdAt: string;
    updatedAt: string;
}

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

export interface UpdateRoomInput
    extends Partial<CreateRoomInput> {
    isActive?: boolean;
    sortOrder?: number;
}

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
