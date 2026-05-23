import { prisma } from '@/lib/prisma';
import type {
    CreateIngredientInput,
    CreateStockLocationInput,
    CreateSupplierInput,
    UpdateSupplierInput,
    CreatePurchaseInput,
} from './inventory.interface';

// --- Ingredients ---

export const createIngredient = async (data: CreateIngredientInput) => {
    return prisma.ingredient.create({
        data: {
            outletId: data.outletId,
            name: data.name,
            unit: data.unit,
        },
    });
};

export const getIngredientsByOutlet = async (outletId: string) => {
    return prisma.ingredient.findMany({
        where: { outletId },
        include: {
            stockBalances: {
                include: { stockLocation: { select: { name: true } } },
            },
        },
    });
};

// --- Stock Locations ---

export const createStockLocation = async (data: CreateStockLocationInput) => {
    return prisma.stockLocation.create({
        data: {
            outletId: data.outletId,
            name: data.name,
        },
    });
};

export const getStockLocationsByOutlet = async (outletId: string) => {
    return prisma.stockLocation.findMany({
        where: { outletId },
    });
};

// --- Suppliers ---

export const createSupplier = async (data: CreateSupplierInput) => {
    return prisma.supplier.create({
        data: {
            outletId: data.outletId,
            name: data.name,
            contact: data.contact ?? null,
            phone: data.phone ?? null,
            email: data.email ?? null,
            address: data.address ?? null,
        },
    });
};

export const getSuppliersByOutlet = async (outletId: string) => {
    return prisma.supplier.findMany({
        where: { outletId },
    });
};

export const updateSupplier = async (supplierId: string, data: UpdateSupplierInput) => {
    const supplier = await prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier) throw new Error('Supplier not found');

    return prisma.supplier.update({
        where: { id: supplierId },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.contact !== undefined && { contact: data.contact }),
            ...(data.phone !== undefined && { phone: data.phone }),
            ...(data.email !== undefined && { email: data.email }),
            ...(data.address !== undefined && { address: data.address }),
        },
    });
};

// --- Purchases ---

const generatePurchaseNumber = (): string => {
    const now = new Date();
    const datePart = now.toISOString().slice(2, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PO-${datePart}-${randomPart}`;
};

export const createPurchase = async (data: CreatePurchaseInput) => {
    const items = data.items.map((item) => ({
        ingredientId: item.ingredientId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.quantity * item.unitPrice,
    }));

    const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);

    return prisma.purchase.create({
        data: {
            outletId: data.outletId,
            supplierId: data.supplierId,
            purchaseNumber: generatePurchaseNumber(),
            purchaseDate: new Date(data.purchaseDate),
            totalAmount,
            items: { create: items },
        },
        include: { items: true },
    });
};

export const getPurchasesByOutlet = async (outletId: string) => {
    return prisma.purchase.findMany({
        where: { outletId },
        include: {
            supplier: { select: { name: true } },
            items: {
                include: { ingredient: { select: { name: true, unit: true } } },
            },
        },
        orderBy: { purchaseDate: 'desc' },
    });
};
