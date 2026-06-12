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

export interface RoomListQuery {
    hotelId?: string;
    roomTypeId?: string;
    floor?: number;
}
