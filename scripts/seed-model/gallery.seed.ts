import { GalleryType, MediaType } from '../../src/app/modules/event/gallery/gallery.interface';
import { prisma } from '../../src/lib/prisma';

interface SeedGalleryOptions {
    hotelId: string;
    userId: string;
    hotelName: string;
}

export const seedGallery = async (options: SeedGalleryOptions) => {
    const { hotelId, userId, hotelName } = options;

    // Image URLs for hotels
    const hotelImages = [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&h=500&fit=crop',
        'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop',
        'https://images.unsplash.com/photo-1442512595331-e89e5040ea51?w=500&h=500&fit=crop',
    ];

    const roomImages = [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&h=500&fit=crop',
        'https://images.unsplash.com/photo-1570129477492-45a003537e1f?w=500&h=500&fit=crop',
    ];

    const eventImages = [
        'https://images.unsplash.com/photo-1519671482677-11fbb00ba884?w=500&h=500&fit=crop',
        'https://images.unsplash.com/photo-1501785888041-af3ee9c470a0?w=500&h=500&fit=crop',
    ];

    const facilityImages = [
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&h=500&fit=crop',
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&h=500&fit=crop',
    ];

    const galleryData = [
        // Hotel images
        ...hotelImages.map((url, index) => ({
            hotelId,
            type: GalleryType.HOTEL,
            mediaType: MediaType.IMAGE,
            url,
            publicId: `hotel-builder/${hotelName.toLowerCase().replace(/\s+/g, '-')}-${index}`,
            caption: `${hotelName} - ${['Entrance', 'Lobby', 'Exterior'][index]}`,
            altText: `Beautiful ${hotelName} ${['entrance', 'lobby', 'exterior'][index]}`,
            uploadedBy: userId,
        })),

        // Room images
        ...roomImages.map((url, index) => ({
            hotelId,
            type: GalleryType.ROOM,
            mediaType: MediaType.IMAGE,
            url,
            publicId: `hotel-builder/${hotelName.toLowerCase().replace(/\s+/g, '-')}-room-${index}`,
            caption: `${hotelName} - Room ${index + 1}`,
            altText: `${hotelName} bedroom with modern furniture`,
            uploadedBy: userId,
        })),

        // Event images
        ...eventImages.map((url, index) => ({
            hotelId,
            type: GalleryType.EVENT,
            mediaType: MediaType.IMAGE,
            url,
            publicId: `hotel-builder/${hotelName.toLowerCase().replace(/\s+/g, '-')}-event-${index}`,
            caption: `${hotelName} - Event Setup ${index + 1}`,
            altText: `${hotelName} event venue setup`,
            uploadedBy: userId,
        })),

        // Facility images
        ...facilityImages.map((url, index) => ({
            hotelId,
            type: GalleryType.FACILITY,
            mediaType: MediaType.IMAGE,
            url,
            publicId: `hotel-builder/${hotelName.toLowerCase().replace(/\s+/g, '-')}-facility-${index}`,
            caption: `${hotelName} - Facility ${index + 1}`,
            altText: `${hotelName} luxury facility`,
            uploadedBy: userId,
        })),
    ];

    const createdGalleries = await Promise.all(
        galleryData.map((item) =>
            prisma.gallery
                .create({
                    data: item,
                })
                .catch((error) => {
                    // If gallery already exists, just skip it
                    console.warn(`Gallery item already exists: ${item.publicId}`);
                    return null;
                }),
        ),
    );

    return createdGalleries.filter((g) => g !== null);
};
