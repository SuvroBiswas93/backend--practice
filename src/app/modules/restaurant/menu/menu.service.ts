import { prisma } from '@/lib/prisma';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput } from './menu.interface';

// --- Category ---

export const createMenuCategory = async (outletId: string, data: CreateMenuCategoryInput) => {
    return prisma.menuCategory.create({
        data: {
            outletId,
            name: data.name,
            sortOrder: data.sortOrder ?? 0,
            isActive: data.isActive ?? true,
        },
    });
};

export const getMenuCategories = async (outletId: string) => {
    return prisma.menuCategory.findMany({
        where: { outletId },
        orderBy: { sortOrder: 'asc' },
    });
};

// --- Menu Items ---

export const createMenuItem = async (data: CreateMenuItemInput) => {
    return prisma.menuItem.create({
        data: {
            categoryId: data.categoryId,
            name: data.name,
            sku: data.sku ?? null,
            price: data.price,
            imageUrl: data.imageUrl ?? null,
            availability: data.availability ?? 'IN_STOCK',
            taxProfileId: data.taxProfileId ?? null,
        },
    });
};

export const getMenuItemsByCategory = async (categoryId: string) => {
    return prisma.menuItem.findMany({
        where: { categoryId },
    });
};

export const updateMenuItem = async (itemId: string, data: UpdateMenuItemInput) => {
    const item = await prisma.menuItem.findUnique({
        where: { id: itemId },
    });

    if (!item) {
        throw new Error('Menu item not found');
    }

    return prisma.menuItem.update({
        where: { id: itemId },
        data: {
            ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
            ...(data.name !== undefined && { name: data.name }),
            ...(data.sku !== undefined && { sku: data.sku }),
            ...(data.price !== undefined && { price: data.price }),
            ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
            ...(data.availability !== undefined && { availability: data.availability }),
            ...(data.taxProfileId !== undefined && { taxProfileId: data.taxProfileId }),
        },
    });
};
