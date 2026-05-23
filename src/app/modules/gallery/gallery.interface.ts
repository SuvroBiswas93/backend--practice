export enum GalleryType {
    HOTEL = 'HOTEL',
    ROOM = 'ROOM',
    EVENT = 'EVENT',
    FACILITY = 'FACILITY',
}

export enum MediaType {
    IMAGE = 'IMAGE',
    VIDEO = 'VIDEO',
    TOUR_360 = 'TOUR_360',
}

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
    publicId?: string;
    caption?: string;
    altText?: string;
    uploadedBy: string;
    createdAt: Date;
    updatedAt: Date;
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
