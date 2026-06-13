const mockPrisma = {
    menuCategory: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    menuItem: {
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

const {
    createMenuCategory,
    getMenuCategories,
    updateMenuCategory,
    deleteMenuCategory,
    createMenuItem,
    getMenuItemsByCategory,
    getAllMenuItems,
    updateMenuItem,
    deleteMenuItem,
} = require('../../../src/app/modules/restaurant/menu/menu.service');

describe('Menu Service', () => {
    const hotelId = 'hotel-001';
    const categoryId = '11111111-1111-4111-8111-111111111111';
    const itemId = '22222222-2222-4222-8222-222222222222';
    const mockCategory = {
        id: categoryId,
        hotelId,
        name: 'Appetizers',
        isActive: true,
    };
    const mockItem = {
        id: itemId,
        hotelId,
        categoryId,
        name: 'Caesar Salad',
        price: 12.99,
        imageUrl: null,
        availability: 'IN_STOCK',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // --- Category Tests ---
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

    // --- Menu Item Tests ---
    describe('createMenuItem', () => {
        it('creates a menu item with hotelId without file', async () => {
            mockPrisma.menuItem.create.mockResolvedValue(mockItem);

            const result = await createMenuItem(hotelId, {
                categoryId,
                name: 'Caesar Salad',
                price: 12.99,
            });

            expect(mockPrisma.menuItem.create).toHaveBeenCalledWith({
                data: {
                    hotelId,
                    categoryId,
                    name: 'Caesar Salad',
                    price: 12.99,
                    imageUrl: null,
                    availability: 'IN_STOCK',
                },
            });
            expect(result.name).toBe('Caesar Salad');
        });

        it('creates a menu item with explicit availability', async () => {
            mockPrisma.menuItem.create.mockResolvedValue({ ...mockItem, availability: 'OUT_OF_STOCK' });

            const result = await createMenuItem(hotelId, {
                categoryId,
                name: 'Pasta',
                price: 15.99,
                availability: 'OUT_OF_STOCK' as any,
            });

            expect(result.availability).toBe('OUT_OF_STOCK');
        });
    });

    describe('getMenuItemsByCategory', () => {
        it('returns items for a category filtered by hotelId', async () => {
            mockPrisma.menuItem.findMany.mockResolvedValue([mockItem]);

            const result = await getMenuItemsByCategory(hotelId, categoryId);

            expect(mockPrisma.menuItem.findMany).toHaveBeenCalledWith({ where: { hotelId, categoryId } });
            expect(result).toHaveLength(1);
        });

        it('returns empty array when no items in category', async () => {
            mockPrisma.menuItem.findMany.mockResolvedValue([]);

            const result = await getMenuItemsByCategory(hotelId, categoryId);

            expect(result).toHaveLength(0);
        });
    });

    describe('getAllMenuItems', () => {
        it('returns all menu items for hotel with category info', async () => {
            const itemWithCategory = { ...mockItem, category: { id: categoryId, name: 'Appetizers' } };
            mockPrisma.menuItem.findMany.mockResolvedValue([itemWithCategory]);

            const result = await getAllMenuItems(hotelId);

            expect(mockPrisma.menuItem.findMany).toHaveBeenCalledWith({
                where: { hotelId },
                include: { category: { select: { id: true, name: true } } },
                orderBy: { name: 'asc' },
            });
            expect(result).toHaveLength(1);
        });
    });

    describe('updateMenuItem', () => {
        it('updates menu item fields after hotel check', async () => {
            mockPrisma.menuItem.findFirst.mockResolvedValue({ id: itemId });
            mockPrisma.menuItem.update.mockResolvedValue({ ...mockItem, name: 'Greek Salad', price: 14.99 });

            const result = await updateMenuItem(itemId, hotelId, { name: 'Greek Salad', price: 14.99 });

            expect(mockPrisma.menuItem.findFirst).toHaveBeenCalledWith({
                where: { id: itemId, hotelId },
                select: { id: true },
            });
            expect(result.name).toBe('Greek Salad');
            expect(result.price).toBe(14.99);
        });

        it('updates only provided fields', async () => {
            mockPrisma.menuItem.findFirst.mockResolvedValue({ id: itemId });
            mockPrisma.menuItem.update.mockResolvedValue({ ...mockItem, price: 9.99 });

            await updateMenuItem(itemId, hotelId, { price: 9.99 });

            expect(mockPrisma.menuItem.update).toHaveBeenCalledWith({
                where: { id: itemId },
                data: { price: 9.99 },
            });
        });

        it('throws when item not found for hotel', async () => {
            mockPrisma.menuItem.findFirst.mockResolvedValue(null);

            await expect(updateMenuItem('nonexistent', hotelId, { name: 'X' })).rejects.toThrow('Menu item not found');
            expect(mockPrisma.menuItem.update).not.toHaveBeenCalled();
        });
    });

    describe('deleteMenuItem', () => {
        it('deletes an existing menu item after hotel check', async () => {
            mockPrisma.menuItem.findFirst.mockResolvedValue({ id: itemId });
            mockPrisma.menuItem.delete.mockResolvedValue(mockItem);

            const result = await deleteMenuItem(itemId, hotelId);

            expect(mockPrisma.menuItem.delete).toHaveBeenCalledWith({ where: { id: itemId } });
            expect(result.id).toBe(itemId);
        });

        it('throws when item not found for hotel', async () => {
            mockPrisma.menuItem.findFirst.mockResolvedValue(null);

            await expect(deleteMenuItem('nonexistent', hotelId)).rejects.toThrow('Menu item not found');
            expect(mockPrisma.menuItem.delete).not.toHaveBeenCalled();
        });
    });
});
