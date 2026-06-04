export interface Outlet {
    id: string;
    hotelId: string;
    name: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateOutletInput {
    name: string;
    isActive?: boolean;
}

export interface UpdateOutletInput {
    name?: string;
    isActive?: boolean;
}

export interface OutletListItem {
    id: string;
    name: string;
    isActive: boolean;
}
