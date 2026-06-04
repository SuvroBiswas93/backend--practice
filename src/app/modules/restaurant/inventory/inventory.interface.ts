export interface CreateIngredientInput {
    outletId: string;
    name: string;
    unit: string;
}

export interface CreateStockLocationInput {
    outletId: string;
    name: string;
}

export interface CreateSupplierInput {
    outletId: string;
    name: string;
    contact?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
}

export interface UpdateSupplierInput {
    name?: string;
    contact?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
}

export interface CreatePurchaseInput {
    outletId: string;
    supplierId: string;
    purchaseDate: string;
    items: CreatePurchaseItemInput[];
}

export interface CreatePurchaseItemInput {
    ingredientId: string;
    quantity: number;
    unitPrice: number;
}
