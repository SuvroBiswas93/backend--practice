const mockPrisma = {
    diningTable: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

jest.mock('@utils', () => ({
    AppError: class AppError extends Error {
        statusCode: number;
        constructor(statusCode: number, message: string) {
            super(message);
            this.statusCode = statusCode;
        }
    },
}));

const { createTable, getTables, updateTable, deleteTable } = require('../../../src/app/modules/restaurant/table/table.service');

describe('Table Service', () => {
    const hotelId = 'hotel-001';
    const tableId = '11111111-1111-4111-8111-111111111111';
    const mockTable = {
        id: tableId,
        hotelId,
        tableNumber: 'T1',
        capacity: 4,
        status: 'AVAILABLE',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createTable', () => {
        it('creates a table with hotelId and default AVAILABLE status', async () => {
            mockPrisma.diningTable.create.mockResolvedValue(mockTable);

            const result = await createTable(hotelId, { tableNumber: 'T1', capacity: 4 });

            expect(mockPrisma.diningTable.create).toHaveBeenCalledWith({
                data: {
                    hotelId,
                    tableNumber: 'T1',
                    capacity: 4,
                    status: 'AVAILABLE',
                },
            });
            expect(result.id).toBe(tableId);
            expect(result.tableNumber).toBe('T1');
        });

        it('creates a table with different capacity', async () => {
            const largeTable = { ...mockTable, tableNumber: 'T2', capacity: 8 };
            mockPrisma.diningTable.create.mockResolvedValue(largeTable);

            const result = await createTable(hotelId, { tableNumber: 'T2', capacity: 8 });

            expect(result.capacity).toBe(8);
        });
    });

    describe('getTables', () => {
        it('returns tables filtered by hotelId', async () => {
            mockPrisma.diningTable.findMany.mockResolvedValue([mockTable]);

            const result = await getTables(hotelId);

            expect(mockPrisma.diningTable.findMany).toHaveBeenCalledWith({
                where: { hotelId },
                orderBy: { tableNumber: 'asc' },
            });
            expect(result).toHaveLength(1);
            expect(result[0].tableNumber).toBe('T1');
        });

        it('returns empty array when no tables exist', async () => {
            mockPrisma.diningTable.findMany.mockResolvedValue([]);

            const result = await getTables(hotelId);

            expect(result).toHaveLength(0);
        });
    });

    describe('updateTable', () => {
        it('updates table fields after hotel check', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue({ id: tableId });
            mockPrisma.diningTable.update.mockResolvedValue({ ...mockTable, tableNumber: 'T1-Updated', capacity: 6 });

            const result = await updateTable(tableId, hotelId, { tableNumber: 'T1-Updated', capacity: 6 });

            expect(mockPrisma.diningTable.findFirst).toHaveBeenCalledWith({
                where: { id: tableId, hotelId },
                select: { id: true },
            });
            expect(result.tableNumber).toBe('T1-Updated');
            expect(result.capacity).toBe(6);
        });

        it('updates only provided fields', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue({ id: tableId });
            mockPrisma.diningTable.update.mockResolvedValue({ ...mockTable, capacity: 10 });

            await updateTable(tableId, hotelId, { capacity: 10 });

            expect(mockPrisma.diningTable.update).toHaveBeenCalledWith({
                where: { id: tableId },
                data: { capacity: 10 },
            });
        });

        it('updates status field', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue({ id: tableId });
            mockPrisma.diningTable.update.mockResolvedValue({ ...mockTable, status: 'OCCUPIED' });

            await updateTable(tableId, hotelId, { status: 'OCCUPIED' as any });

            expect(mockPrisma.diningTable.update).toHaveBeenCalledWith({
                where: { id: tableId },
                data: { status: 'OCCUPIED' },
            });
        });

        it('throws when table not found for hotel', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue(null);

            await expect(updateTable('nonexistent', hotelId, { tableNumber: 'T1' })).rejects.toThrow('Table not found');
            expect(mockPrisma.diningTable.update).not.toHaveBeenCalled();
        });
    });

    describe('deleteTable', () => {
        it('deletes an existing table after hotel check', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue({ id: tableId });
            mockPrisma.diningTable.delete.mockResolvedValue(mockTable);

            const result = await deleteTable(tableId, hotelId);

            expect(mockPrisma.diningTable.delete).toHaveBeenCalledWith({ where: { id: tableId } });
            expect(result.id).toBe(tableId);
        });

        it('throws when table not found for hotel', async () => {
            mockPrisma.diningTable.findFirst.mockResolvedValue(null);

            await expect(deleteTable('nonexistent', hotelId)).rejects.toThrow('Table not found');
            expect(mockPrisma.diningTable.delete).not.toHaveBeenCalled();
        });
    });
});
