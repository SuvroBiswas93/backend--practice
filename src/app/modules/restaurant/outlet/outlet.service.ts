import * as crypto from 'crypto';
import { type Outlet, type CreateOutletInput, type UpdateOutletInput, type OutletListItem } from './outlet.interface';

// Temporary in-memory DB
export const mockOutletsDb: Outlet[] = [];

export async function createOutlet(hotelId: string, data: CreateOutletInput): Promise<Outlet> {
    const now = new Date().toISOString();

    const newOutlet: Outlet = {
        id: crypto.randomUUID(),
        hotelId,
        name: data.name,
        isActive: data.isActive ?? true,
        createdAt: now,
        updatedAt: now,
    };

    mockOutletsDb.push(newOutlet);
    return newOutlet;
}

export async function getOutletsForList(hotelId: string): Promise<OutletListItem[]> {
    return mockOutletsDb
        .filter((outlet) => outlet.hotelId === hotelId)
        .map(({ id, name, isActive }) => ({ id, name, isActive }));
}

export async function getOutletById(hotelId: string, outletId: string): Promise<Outlet | null> {
    const outlet = mockOutletsDb.find(
        (outlet) => outlet.id === outletId && outlet.hotelId === hotelId
    );
    return outlet ?? null;
}

export async function updateOutlet(
    hotelId: string,
    outletId: string,
    data: UpdateOutletInput
): Promise<Outlet> {
    const index = mockOutletsDb.findIndex(
        (outlet) => outlet.id === outletId && outlet.hotelId === hotelId
    );

    if (index === -1) {
        throw new Error('Restaurant outlet not found or access denied');
    }

    const currentOutlet = mockOutletsDb[index]!;

    const updatedOutlet: Outlet = {
        ...currentOutlet,
        name: data.name ?? currentOutlet.name,
        isActive: data.isActive ?? currentOutlet.isActive,
        updatedAt: new Date().toISOString(),
    };

    mockOutletsDb[index] = updatedOutlet;
    return updatedOutlet;
}

export async function toggleOutletStatus(
    hotelId: string,
    outletId: string,
    isActive: boolean
): Promise<Outlet> {
    return updateOutlet(hotelId, outletId, { isActive });
}
