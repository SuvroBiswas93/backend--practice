import * as crypto from 'crypto';
import { type DiningTable, type CreateTableInput, type UpdateTableInput, TableStatus } from './table.interface';

// Temporary in-memory DB
export const mockTablesDb: DiningTable[] = [];

export async function createTable(data: CreateTableInput): Promise<DiningTable> {
    const now = new Date().toISOString();

    const newTable: DiningTable = {
        id: crypto.randomUUID(),
        outletId: data.outletId,
        tableNumber: data.tableNumber,
        capacity: data.capacity,
        status: TableStatus.AVAILABLE,
        floor: data.floor ?? null,
        createdAt: now,
        updatedAt: now,
    };

    mockTablesDb.push(newTable);
    return newTable;
}

export async function getTablesByOutlet(outletId: string): Promise<DiningTable[]> {
    return mockTablesDb.filter((table) => table.outletId === outletId);
}

export async function updateTable(
    tableId: string,
    data: UpdateTableInput
): Promise<DiningTable> {
    const index = mockTablesDb.findIndex((table) => table.id === tableId);

    if (index === -1) {
        throw new Error('Table not found');
    }

    const currentTable = mockTablesDb[index]!;

    const updatedTable: DiningTable = {
        ...currentTable,
        ...data,
        updatedAt: new Date().toISOString(),
    };

    mockTablesDb[index] = updatedTable;
    return updatedTable;
}
