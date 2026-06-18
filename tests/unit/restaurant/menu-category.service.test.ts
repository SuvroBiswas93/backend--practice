const mockPrisma = {
    menuCategory: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
};

jest.mock('@db', () => ({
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

const {
    createMenuCategory,
    getMenuCategories,
    updateMenuCategory,
    deleteMenuCategory,
} = require('../../../src/app/modules/restaurant/menu-category/menu-category.service');

describe('MenuCategory Service', () => {
    const hotelId = 'hotel-001';
    const categoryId = '11111111-1111-4111-8111-111111111111';
    const mockCategory = {
        id: categoryId,
        hotelId,
        name: 'Appetizers',
        isActive: true,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createMenuCategory', () => {
        it('creates a category with hotelId and default isActive true', async () => {
            mockPrisma.menuCategory.create.mockResolvedValue(mockCategory);

            const result = await createMenuCategory(hotelId, { name: 'Appetizers' });

            expect(mockPrisma.menuCategory.create).toHaveBeenCalledWith({
                data: { hotelId, name: 'Appetizers', isActive: true },
            });
            expect(result.name).toBe('Appetizers');
        });

        it('creates a category with explicit isActive', async () => {
            mockPrisma.menuCategory.create.mockResolvedValue({ ...mockCategory, isActive: false });

            const result = await createMenuCategory(hotelId, { name: 'Drinks', isActive: false });

            expect(result.isActive).toBe(false);
        });
    });

    describe('getMenuCategories', () => {
        it('returns categories filtered by hotelId ordered by name asc', async () => {
            mockPrisma.menuCategory.findMany.mockResolvedValue([mockCategory]);

            const result = await getMenuCategories(hotelId);

            expect(mockPrisma.menuCategory.findMany).toHaveBeenCalledWith({
                where: { hotelId },
                orderBy: { name: 'asc' },
            });
            expect(result).toHaveLength(1);
        });

        it('returns empty array when no categories exist', async () => {
            mockPrisma.menuCategory.findMany.mockResolvedValue([]);

            const result = await getMenuCategories(hotelId);

            expect(result).toHaveLength(0);
        });
    });

    describe('updateMenuCategory', () => {
        it('updates category fields after hotel check', async () => {
            mockPrisma.menuCategory.findFirst.mockResolvedValue({ id: categoryId });
            mockPrisma.menuCategory.update.mockResolvedValue({ ...mockCategory, name: 'Starters' });

            const result = await updateMenuCategory(categoryId, hotelId, { name: 'Starters' });

            expect(mockPrisma.menuCategory.findFirst).toHaveBeenCalledWith({
                where: { id: categoryId, hotelId },
                select: { id: true },
            });
            expect(result.name).toBe('Starters');
        });

        it('updates isActive field', async () => {
            mockPrisma.menuCategory.findFirst.mockResolvedValue({ id: categoryId });
            mockPrisma.menuCategory.update.mockResolvedValue({ ...mockCategory, isActive: false });

            const result = await updateMenuCategory(categoryId, hotelId, { isActive: false });

            expect(result.isActive).toBe(false);
        });

        it('throws when category not found for hotel', async () => {
            mockPrisma.menuCategory.findFirst.mockResolvedValue(null);

            await expect(updateMenuCategory('nonexistent', hotelId, { name: 'X' })).rejects.toThrow('Menu category not found');
            expect(mockPrisma.menuCategory.update).not.toHaveBeenCalled();
        });
    });

    describe('deleteMenuCategory', () => {
        it('deletes an existing category after hotel check', async () => {
            mockPrisma.menuCategory.findFirst.mockResolvedValue({ id: categoryId });
            mockPrisma.menuCategory.delete.mockResolvedValue(mockCategory);

            const result = await deleteMenuCategory(categoryId, hotelId);

            expect(mockPrisma.menuCategory.delete).toHaveBeenCalledWith({ where: { id: categoryId } });
            expect(result.id).toBe(categoryId);
        });

        it('throws when category not found for hotel', async () => {
            mockPrisma.menuCategory.findFirst.mockResolvedValue(null);

            await expect(deleteMenuCategory('nonexistent', hotelId)).rejects.toThrow('Menu category not found');
            expect(mockPrisma.menuCategory.delete).not.toHaveBeenCalled();
        });
    });
});
