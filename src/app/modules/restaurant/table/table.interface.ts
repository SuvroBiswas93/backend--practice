export enum TableStatus {
    AVAILABLE = 'AVAILABLE',
    RESERVED = 'RESERVED',
    OCCUPIED = 'OCCUPIED',
    CLEANING = 'CLEANING',
}

export interface DiningTable {
    id: string;
    tableNumber: string;
    capacity: number;
    status: TableStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTableInput {
    tableNumber: string;
    capacity: number;
}

export interface UpdateTableInput {
    tableNumber?: string;
    capacity?: number;
    status?: TableStatus;
}
