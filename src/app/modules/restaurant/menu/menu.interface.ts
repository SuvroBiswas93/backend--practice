export enum MenuItemAvailability {
    IN_STOCK = 'IN_STOCK',
    OUT_OF_STOCK = 'OUT_OF_STOCK',
    SEASONAL = 'SEASONAL',
}

export interface MenuCategory {
    id: string;
    outletId: string;
    name: string;
    sortOrder: number;
    isActive: boolean;
}

export interface MenuItem {
    id: string;
    categoryId: string;
    name: string;
    sku: string | null;
    price: number;
    imageUrl: string | null;
    availability: MenuItemAvailability;
    taxProfileId: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateMenuCategoryInput {
    name: string;
    sortOrder?: number;
    isActive?: boolean;
}

export interface CreateMenuItemInput {
    categoryId: string;
    name: string;
    sku?: string | null;
    price: number;
    imageUrl?: string | null;
    availability?: MenuItemAvailability;
    taxProfileId?: string | null;
}

export interface UpdateMenuItemInput {
    categoryId?: string;
    name?: string;
    sku?: string | null;
    price?: number;
    imageUrl?: string | null;
    availability?: MenuItemAvailability;
    taxProfileId?: string | null;
}
