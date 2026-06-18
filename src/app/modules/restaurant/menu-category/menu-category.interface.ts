export interface MenuCategory {
    id: string;
    name: string;
    isActive: boolean;
}

export interface CreateMenuCategoryInput {
    name: string;
    isActive?: boolean;
}

export interface UpdateMenuCategoryInput {
    name?: string;
    isActive?: boolean;
}
