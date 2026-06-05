import { prisma } from '@/lib/prisma';
import { type CreateTableInput, type UpdateTableInput } from './table.interface';

export const createTable = async (data: CreateTableInput) => {
    return prisma.diningTable.create({
        data: {
            tableNumber: data.tableNumber,
            capacity: data.capacity,
            status: 'AVAILABLE',
        },
    });
};

export const getTables = async () => {
    return prisma.diningTable.findMany();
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
        },
    });
};

export const deleteTable = async (tableId: string) => {
    const table = await prisma.diningTable.findUnique({
        where: { id: tableId },
    });

    if (!table) {
        throw new Error('Table not found');
    }

    return prisma.diningTable.delete({
        where: { id: tableId },
    });
};

