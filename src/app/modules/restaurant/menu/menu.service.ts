import { prisma } from '@/lib/prisma';
import { AppError } from '@utils';
import { type CreateMenuCategoryInput, type CreateMenuItemInput, type UpdateMenuItemInput, type UpdateMenuCategoryInput } from './menu.interface';

// --- Assertions ---

const assertCategoryBelongsToHotel = async (categoryId: string, hotelId: string) => {
    const category = await prisma.menuCategory.findFirst({
        where: { id: categoryId, hotelId },
        select: { id: true },
    });
    if (!category) {
        throw new AppError(404, 'Menu category not found');
    }
    return category;
};

const assertItemBelongsToHotel = async (itemId: string, hotelId: string) => {
    const item = await prisma.menuItem.findFirst({
        where: { id: itemId, hotelId },
        select: { id: true },
    });
    if (!item) {
        throw new AppError(404, 'Menu item not found');
    }
    return item;
};

// --- Category ---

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

export const updateMenuCategory = async (categoryId: string, hotelId: string, data: UpdateMenuCategoryInput) => {
    await assertCategoryBelongsToHotel(categoryId, hotelId);

    return prisma.menuCategory.update({
        where: { id: categoryId },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
        },
    });
};

export const deleteMenuCategory = async (categoryId: string, hotelId: string) => {
    await assertCategoryBelongsToHotel(categoryId, hotelId);

    return prisma.menuCategory.delete({
        where: { id: categoryId },
    });
};

// --- Menu Items ---

export const createMenuItem = async (hotelId: string, data: CreateMenuItemInput, file?: { buffer: Buffer; mimetype: string; originalname: string }): Promise<any> => {
    let imageUrl: string | null = data.imageUrl ?? null;

    if (file) {
        const { supabase, supabaseAdmin } = await import('@config/supabase.config');
        const { MENU_ITEM_IMAGES_BUCKET } = await import('./menu.constants.js');
        const path = await import('node:path');

        const ext = path.extname(file.originalname) || '.jpg';
        const filename = `${crypto.randomUUID()}${ext}`;
        const storagePath = `menu-items/${filename}`;
        const client = supabaseAdmin ?? supabase;

        const { error } = await client.storage.from(MENU_ITEM_IMAGES_BUCKET).upload(storagePath, file.buffer, { contentType: file.mimetype, upsert: false });
        if (error) throw new AppError(500, `Upload failed: ${error.message}`);

        const { data: urlData } = supabase.storage.from(MENU_ITEM_IMAGES_BUCKET).getPublicUrl(storagePath);
        imageUrl = urlData.publicUrl;
    }

    return prisma.menuItem.create({
        data: {
            hotelId,
            categoryId: data.categoryId,
            name: data.name,
            price: data.price,
            imageUrl,
            availability: data.availability ?? 'IN_STOCK',
        },
    });
};

export const getMenuItemsByCategory = async (hotelId: string | null, categoryId: string) => {
    return prisma.menuItem.findMany({
        where: {
            ...(hotelId && { hotelId }),
            categoryId,
        },
    });
};

export const getAllMenuItems = async (hotelId: string | null) => {
    return prisma.menuItem.findMany({
        where: {
            ...(hotelId && { hotelId }),
        },
        include: { category: { select: { id: true, name: true } } },
        orderBy: { name: 'asc' },
    });
};

export const updateMenuItem = async (itemId: string, hotelId: string, data: UpdateMenuItemInput) => {
    await assertItemBelongsToHotel(itemId, hotelId);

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

export const deleteMenuItem = async (itemId: string, hotelId: string) => {
    await assertItemBelongsToHotel(itemId, hotelId);

    return prisma.menuItem.delete({
        where: { id: itemId },
    });
};

export const uploadMenuItemImage = async (hotelId: string, itemId: string, fileBuffer: Buffer, mimeType: string, originalName: string): Promise<string> => {
    await assertItemBelongsToHotel(itemId, hotelId);

    const { supabase, supabaseAdmin } = await import('@config/supabase.config');
    const { MENU_ITEM_IMAGES_BUCKET } = await import('./menu.constants.js');
    const path = await import('node:path');

    const ext = path.extname(originalName) || '.jpg';
    const filename = `${crypto.randomUUID()}${ext}`;
    const storagePath = `menu-items/${itemId}/${filename}`;
    const client = supabaseAdmin ?? supabase;

    const { error } = await client.storage.from(MENU_ITEM_IMAGES_BUCKET).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: true });
    if (error) throw new AppError(500, `Upload failed: ${error.message}`);

    const { data: urlData } = supabase.storage.from(MENU_ITEM_IMAGES_BUCKET).getPublicUrl(storagePath);

    await prisma.menuItem.update({
        where: { id: itemId },
        data: { imageUrl: urlData.publicUrl },
    });

    return urlData.publicUrl;
};
