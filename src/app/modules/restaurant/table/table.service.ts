import { prisma } from '@db';
import { AppError } from '@utils';
import type { CreateTableInput, UpdateTableInput } from './table.interface';

const assertTableBelongsToHotel = async (tableId: string, hotelId: string | null) => {
    if (!hotelId) {
        const table = await prisma.diningTable.findUnique({
            where: { id: tableId },
            select: { id: true },
        });
        if (!table) {
            throw new AppError(404, 'Table not found');
        }
        return table;
    }

    const table = await prisma.diningTable.findFirst({
        where: { id: tableId, hotelId },
        select: { id: true },
    });
    if (!table) {
        throw new AppError(404, 'Table not found');
    }
    return table;
};

export const createTable = async (hotelId: string, data: CreateTableInput) => {
    return prisma.diningTable.create({
        data: {
            hotelId,
            tableNumber: data.tableNumber,
            capacity: data.capacity,
            status: 'AVAILABLE',
        },
    });
};

export const getTables = async (hotelId: string | null) => {
    return prisma.diningTable.findMany({
        where: {
            ...(hotelId && { hotelId }),
        },
        orderBy: { tableNumber: 'asc' },
    });
};

export const updateTable = async (tableId: string, hotelId: string, data: UpdateTableInput) => {
    await assertTableBelongsToHotel(tableId, hotelId);

    return prisma.diningTable.update({
        where: { id: tableId },
        data: {
            ...(data.tableNumber !== undefined && { tableNumber: data.tableNumber }),
            ...(data.capacity !== undefined && { capacity: data.capacity }),
            ...(data.status !== undefined && { status: data.status }),
        },
    });
};

export const deleteTable = async (tableId: string, hotelId: string | null) => {
    await assertTableBelongsToHotel(tableId, hotelId);

    return prisma.diningTable.delete({
        where: { id: tableId },
    });
};
