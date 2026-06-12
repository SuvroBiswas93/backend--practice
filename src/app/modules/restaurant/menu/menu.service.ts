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

export const createMenuItem = async (data: CreateMenuItemInput, file?: { buffer: Buffer; mimetype: string; originalname: string }): Promise<any> => {
    // Upload image first if provided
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
        if (error) throw new Error(`Upload failed: ${error.message}`);

        const { data: urlData } = supabase.storage.from(MENU_ITEM_IMAGES_BUCKET).getPublicUrl(storagePath);
        imageUrl = urlData.publicUrl;
    }

    return prisma.menuItem.create({
        data: {
            categoryId: data.categoryId,
            name: data.name,
            price: data.price,
            imageUrl,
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

export const uploadMenuItemImage = async (itemId: string, fileBuffer: Buffer, mimeType: string, originalName: string): Promise<string> => {
    const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!item) throw new Error('Menu item not found');

    const { supabase, supabaseAdmin } = await import('@config/supabase.config');
    const { MENU_ITEM_IMAGES_BUCKET } = await import('./menu.constants.js');
    const path = await import('node:path');

    const ext = path.extname(originalName) || '.jpg';
    const filename = `${crypto.randomUUID()}${ext}`;
    const storagePath = `menu-items/${itemId}/${filename}`;
    const client = supabaseAdmin ?? supabase;

    const { error } = await client.storage.from(MENU_ITEM_IMAGES_BUCKET).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: true });
    if (error) throw new Error(`Upload failed: ${error.message}`);

    const { data: urlData } = supabase.storage.from(MENU_ITEM_IMAGES_BUCKET).getPublicUrl(storagePath);

    await prisma.menuItem.update({
        where: { id: itemId },
        data: { imageUrl: urlData.publicUrl },
    });

    return urlData.publicUrl;
};
