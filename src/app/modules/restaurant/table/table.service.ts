import { prisma } from '@/lib/prisma';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';

export const createTable = async (data: CreateTableInput) => {
    return prisma.diningTable.create({
        data: {
            outletId: data.outletId,
            tableNumber: data.tableNumber,
            capacity: data.capacity,
            status: 'AVAILABLE',
            floor: data.floor ?? null,
        },
    });
};

export const getTablesByOutlet = async (outletId: string) => {
    return prisma.diningTable.findMany({
        where: { outletId },
    });
};

export const updateTable = async (tableId: string, data: UpdateTableInput) => {
    const table = await prisma.diningTable.findUnique({
        where: { id: tableId },
    });

    if (!table) {
        throw new Error('Table not found');
    }

    return prisma.diningTable.update({
        where: { id: tableId },
        data: {
            ...(data.tableNumber !== undefined && { tableNumber: data.tableNumber }),
            ...(data.capacity !== undefined && { capacity: data.capacity }),
            ...(data.status !== undefined && { status: data.status }),
            ...(data.floor !== undefined && { floor: data.floor }),
        },
    });
};
