import * as crypto from 'crypto';
import {
    type MenuCategory,
    type MenuItem,
    type CreateMenuCategoryInput,
    type CreateMenuItemInput,
    type UpdateMenuItemInput,
    MenuItemAvailability,
} from './menu.interface';

// Temporary in-memory DBs
export const mockMenuCategoriesDb: MenuCategory[] = [];
export const mockMenuItemsDb: MenuItem[] = [];

// --- Category Service ---
export async function createMenuCategory(outletId: string, data: CreateMenuCategoryInput): Promise<MenuCategory> {
    const newCategory: MenuCategory = {
        id: crypto.randomUUID(),
        outletId,
        name: data.name,
        sortOrder: data.sortOrder ?? mockMenuCategoriesDb.length,
        isActive: data.isActive ?? true,
    };

    mockMenuCategoriesDb.push(newCategory);
    return newCategory;
}

export async function getMenuCategories(outletId: string): Promise<MenuCategory[]> {
    return mockMenuCategoriesDb
        .filter((cat) => cat.outletId === outletId)
        .sort((a, b) => a.sortOrder - b.sortOrder);
}

// --- Menu Item Service ---
export async function createMenuItem(data: CreateMenuItemInput): Promise<MenuItem> {
    const now = new Date().toISOString();

    const newItem: MenuItem = {
        id: crypto.randomUUID(),
        categoryId: data.categoryId,
        name: data.name,
        sku: data.sku ?? null,
        price: data.price,
        imageUrl: data.imageUrl ?? null,
        availability: data.availability ?? MenuItemAvailability.IN_STOCK,
        taxProfileId: data.taxProfileId ?? null,
        createdAt: now,
        updatedAt: now,
    };

    mockMenuItemsDb.push(newItem);
    return newItem;
}

export async function getMenuItemsByCategory(categoryId: string): Promise<MenuItem[]> {
    return mockMenuItemsDb.filter((item) => item.categoryId === categoryId);
}

export async function updateMenuItem(
    itemId: string,
    data: UpdateMenuItemInput
): Promise<MenuItem> {
    const index = mockMenuItemsDb.findIndex((item) => item.id === itemId);

    if (index === -1) {
        throw new Error('Menu item not found');
    }

    const currentItem = mockMenuItemsDb[index]!;

    const updatedItem: MenuItem = {
        ...currentItem,
        ...data,
        updatedAt: new Date().toISOString(),
    };

    mockMenuItemsDb[index] = updatedItem;
    return updatedItem;
}
