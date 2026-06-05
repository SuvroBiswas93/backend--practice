export enum MenuItemAvailability {
    IN_STOCK = 'IN_STOCK',
    OUT_OF_STOCK = 'OUT_OF_STOCK',
    SEASONAL = 'SEASONAL',
}

export interface MenuCategory {
    id: string;
    name: string;
    isActive: boolean;
}

export interface MenuItem {
    id: string;
    categoryId: string;
    name: string;
    price: number;
    imageUrl: string | null;
    availability: MenuItemAvailability;
    createdAt: string;
    updatedAt: string;
}

export interface CreateMenuCategoryInput {
    name: string;
    isActive?: boolean;
}

export interface CreateMenuItemInput {
    categoryId: string;
    name: string;
    price: number;
    imageUrl?: string | null;
    availability?: MenuItemAvailability;
}

export interface UpdateMenuItemInput {
    categoryId?: string;
    name?: string;
    price?: number;
    imageUrl?: string | null;
    availability?: MenuItemAvailability;
}

export interface UpdateMenuCategoryInput {
    name?: string;
    isActive?: boolean;
}

