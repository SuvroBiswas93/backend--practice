export interface AddressInput {
    street: string;
    city: string;
    state?: string;
    postalCode?: string;
    country: string;
}

export interface SocialLinksInput {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
}

export interface DomainInput {
    domainName: string;
    isVerified?: boolean;
}

export interface ThemeInput {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
}

export interface CreateHotelInput {
    name: string;
    description?: string;
    address?: AddressInput;
    phone?: string;
    email?: string;
    locationLat?: number;
    locationLng?: number;
    logoUrl?: string;
    faviconUrl?: string;
    socialLinks?: SocialLinksInput;
    domain?: DomainInput;
    theme?: ThemeInput;
    templateId?: string;
    subscriptionId?: string;
}

export type UpdateHotelInput = Partial<CreateHotelInput>;
export type CreateHotelBody = CreateHotelInput;
export type UpdateHotelBody = UpdateHotelInput;

export interface HotelListQuery {
    page?: number;
    limit?: number;
    search?: string;
    userId?: string;
    userRole?: string;
}
