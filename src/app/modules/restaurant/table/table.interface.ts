export enum TableStatus {
    AVAILABLE = 'AVAILABLE',
    RESERVED = 'RESERVED',
    OCCUPIED = 'OCCUPIED',
    CLEANING = 'CLEANING',
}

export interface DiningTable {
    id: string;
    outletId: string;
    tableNumber: string;
    capacity: number;
    status: TableStatus;
    floor: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTableInput {
    outletId: string;
    tableNumber: string;
    capacity: number;
    floor?: string | null;
}

export interface UpdateTableInput {
    tableNumber?: string;
    capacity?: number;
    status?: TableStatus;
    floor?: string | null;
}
