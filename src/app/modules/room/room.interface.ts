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

export interface RoomType {
    id: string;
    hotelId: string;
    name: string;
    slug: string;
    sizeSqf: number | null;
    pax: number;
    createdAt: Date;
    updatedAt: Date;
    rooms?: Room[];
    amenities?: RoomTypeAmenityJoined[];
    _count?: { rooms: number; amenities: number };
}

export interface RoomTypeAmenityJoined {
    id: string;
    roomTypeId: string;
    amenityId: string;
    amenity: { id: string; name: string; slug: string; icon: string | null; category: string };
}

export interface CreateRoomTypeInput {
    name: string;
    sizeSqf?: number | null;
    pax: number;
}

export interface UpdateRoomTypeInput {
    name?: string;
    sizeSqf?: number | null;
    pax?: number;
}

export interface RoomTypeListItem {
    id: string;
    name: string;
    slug: string;
    sizeSqf: number | null;
    pax: number;
    roomCount: number;
    amenityCount: number;
    thumbnailUrl: string | null;
}

export interface Room {
    id: string;
    roomTypeId: string;
    number: string;
    floor: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateRoomInput {
    roomTypeId: string;
    number: string;
    floor: number;
}

export interface UpdateRoomInput {
    number?: string;
    floor?: number;
}

export interface RoomImage {
    id: string;
    url: string;
    roomId: string;
}
