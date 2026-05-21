export const RoomBedType = {
    SINGLE: 'SINGLE',
    DOUBLE: 'DOUBLE',
    QUEEN: 'QUEEN',
    KING: 'KING',
    TWIN: 'TWIN',
    FAMILY: 'FAMILY',
    SUITE: 'SUITE',
} as const;
export type RoomBedType = (typeof RoomBedType)[keyof typeof RoomBedType];
export const RoomStatus = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
} as const;
export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];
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
    bedType: RoomBedType | null;
    bedCount: number;
    amenities: string[];
    photos: string[];
    isActive: boolean;
    status: RoomStatus;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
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
    bedType?: RoomBedType | null;
    bedCount: number;
    amenities?: string[];
    photos?: string[];
    minStay?: number;
    maxStay?: number;
    checkInTime?: string;
    checkOutTime?: string;
    status?: RoomStatus;
}
export interface UpdateRoomInput extends Partial<CreateRoomInput> {
    isActive?: boolean;
    sortOrder?: number;
    status?: RoomStatus;
}
export interface RoomListItem {
    id: string;
    name: string;
    slug: string;
    pricePerNight: number;
    bedType: RoomBedType | null;
    maxGuests: number;
    photos: string[];
    status: RoomStatus;
    sortOrder: number;
}
