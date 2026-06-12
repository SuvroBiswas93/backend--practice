export interface Amenity {
    id: string;
    name: string;
    slug: string;
    icon: string | null;
    description: string | null;
    category: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface RoomTypeAmenityJoined {
    id: string;
    roomTypeId: string;
    amenityId: string;
    amenity: { id: string; name: string; slug: string; icon: string | null; category: string };
}
