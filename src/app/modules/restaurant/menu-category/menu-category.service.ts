import { prisma } from '@db';
import { AppError } from '@utils';
import type { CreateMenuCategoryInput, UpdateMenuCategoryInput } from './menu-category.interface';

const assertCategoryBelongsToHotel = async (categoryId: string, hotelId: string | null) => {
    if (!hotelId) {
        const category = await prisma.menuCategory.findUnique({
            where: { id: categoryId },
            select: { id: true },
        });
        if (!category) {
            throw new AppError(404, 'Menu category not found');
        }
        return category;
    }

    const category = await prisma.menuCategory.findFirst({
        where: { id: categoryId, hotelId },
        select: { id: true },
    });
    if (!category) {
        throw new AppError(404, 'Menu category not found');
    }
    return category;
};

export const createMenuCategory = async (hotelId: string, data: CreateMenuCategoryInput) => {
    return prisma.menuCategory.create({
        data: {
            hotelId,
            name: data.name,
            isActive: data.isActive ?? true,
        },
    });
};

export const getMenuCategories = async (hotelId: string | null) => {
    return prisma.menuCategory.findMany({
        where: {
            ...(hotelId && { hotelId }),
        },
        orderBy: { name: 'asc' },
    });
};

export const updateMenuCategory = async (categoryId: string, hotelId: string | null, data: UpdateMenuCategoryInput) => {
    await assertCategoryBelongsToHotel(categoryId, hotelId);

    return prisma.menuCategory.update({
        where: { id: categoryId },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
    });
};

export const deleteMenuCategory = async (categoryId: string, hotelId: string | null) => {
    await assertCategoryBelongsToHotel(categoryId, hotelId);

    return prisma.menuCategory.delete({
        where: { id: categoryId },
    });
};
