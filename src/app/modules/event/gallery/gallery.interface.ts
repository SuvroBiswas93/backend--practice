import { GalleryType, MediaType } from '@/generated/prisma/enums';

export { GalleryType, MediaType };


export interface GalleryPricingModel {
    priceType?: string;
    amount?: number;
}

export interface CreateGalleryInput {
    hotelId: string;
    type: GalleryType;
    mediaType: MediaType;
    url: string;
    publicId?: string;
    caption?: string;
    altText?: string;
}

export interface UpdateGalleryInput {
    type?: GalleryType;
    mediaType?: MediaType;
    url?: string;
    publicId?: string;
    caption?: string;
    altText?: string;
}

export interface GalleryListQuery {
    hotelId?: string;
    type?: GalleryType;
    mediaType?: MediaType;
    uploadedBy?: string;
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'updatedAt';
    sortOrder?: 'asc' | 'desc';
}

export interface GalleryResponse {
    id: string;
    hotelId: string;
    type: GalleryType;
    mediaType: MediaType;
    url: string;
    publicId?: string | null;
    caption?: string | null;
    altText?: string | null;
    uploadedBy: string;
    createdAt: Date;
    updatedAt: Date;
    hotel?: {
        id: string;
        name: string;
        slug: string;
    };
    user?: {
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
    };
}

export interface GalleryListResponse {
    items: GalleryResponse[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}
