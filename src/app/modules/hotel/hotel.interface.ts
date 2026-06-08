export interface CreateHotelInput {
    name: string;
    description: string;
    addressId: string;
    phone: string;
    email: string;
    locationLat: number;
    locationLng: number;
    logoUrl: string;
    faviconUrl: string;
    templateId: string;
    socialLinksId: string;
    domainId: string;
    subscriptionId: string;
    themeId: string;
}

export type UpdateHotelInput = Partial<CreateHotelInput>;
export type CreateHotelBody = CreateHotelInput;
export type UpdateHotelBody = UpdateHotelInput;

export interface HotelListQuery {
    page?: number;
    limit?: number;
    search?: string;
}
