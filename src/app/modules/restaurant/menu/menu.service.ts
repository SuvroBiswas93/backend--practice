import { prisma } from '@/lib/prisma';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput, type UpdateMenuCategoryInput } from './menu.interface';

// --- Category ---

export const createMenuCategory = async (data: CreateMenuCategoryInput) => {
    return prisma.menuCategory.create({
        data: {
            name: data.name,
            isActive: data.isActive ?? true,
        },
    });
};

export const getMenuCategories = async () => {
    return prisma.menuCategory.findMany({
        orderBy: { name: 'asc' },
    });
};

export const updateMenuCategory = async (categoryId: string, data: UpdateMenuCategoryInput) => {
    const category = await prisma.menuCategory.findUnique({
        where: { id: categoryId },
    });

    if (!category) {
        throw new Error('Menu category not found');
    }

    return prisma.menuCategory.update({
        where: { id: categoryId },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
    });
};

export const deleteMenuCategory = async (categoryId: string) => {
    const category = await prisma.menuCategory.findUnique({
        where: { id: categoryId },
    });

    if (!category) {
        throw new Error('Menu category not found');
    }

    return prisma.menuCategory.delete({
        where: { id: categoryId },
    });
};

// --- Menu Items ---

export const createMenuItem = async (data: CreateMenuItemInput) => {
    return prisma.menuItem.create({
        data: {
            categoryId: data.categoryId,
            name: data.name,
            price: data.price,
            imageUrl: data.imageUrl ?? null,
            availability: data.availability ?? 'IN_STOCK',
        },
    });
};

export const getMenuItemsByCategory = async (categoryId: string) => {
    return prisma.menuItem.findMany({
        where: { categoryId },
    });
};

export const getAllMenuItems = async () => {
    return prisma.menuItem.findMany({
        include: { category: { select: { id: true, name: true } } },
        orderBy: { name: 'asc' },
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
            ...(data.price !== undefined && { price: data.price }),
            ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
            ...(data.availability !== undefined && { availability: data.availability }),
        },
    });
};

export const deleteMenuItem = async (itemId: string) => {
    const item = await prisma.menuItem.findUnique({
        where: { id: itemId },
    });

    if (!item) {
        throw new Error('Menu item not found');
    }

    return prisma.menuItem.delete({
        where: { id: itemId },
    });
};
