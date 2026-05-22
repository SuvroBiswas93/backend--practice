export enum HotelStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    SUSPENDED = 'SUSPENDED',
    MAINTENANCE = 'MAINTENANCE',
}

export interface HotelThemeConfig {
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
}

export interface HotelSeoConfig {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    ogImage?: string;
}

export interface CreateHotelInput {
    ownerId: string;
    name: string;
    description?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    postalCode?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    logoUrl?: string | null;
    faviconUrl?: string | null;
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    seoConfig?: HotelSeoConfig;
    status?: HotelStatus;
}

export interface UpdateHotelInput {
    name?: string;
    description?: string | null;
    address?: string | null;
    city?: string | null;
    country?: string | null;
    postalCode?: string | null;
    phone?: string | null;
    email?: string | null;
    website?: string | null;
    logoUrl?: string | null;
    faviconUrl?: string | null;
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    seoConfig?: HotelSeoConfig;
    status?: HotelStatus;
}

export interface HotelListQuery {
    ownerId?: string;
    status?: HotelStatus;
    city?: string;
    published?: boolean;
}

export interface HotelFilterOptions {
    page?: number;
    limit?: number;
    search?: string;
}
