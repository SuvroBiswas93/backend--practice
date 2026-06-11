import { prisma } from '@db';
import { GalleryType } from '../../src/generated/prisma/enums';

const galleryImages: Array<{ url: string; altText: string; type: GalleryType }> = [
    { url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&h=500&fit=crop', altText: 'Hotel entrance', type: GalleryType.HOTEL },
    { url: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=500&h=500&fit=crop', altText: 'Hotel lobby', type: GalleryType.HOTEL },
    { url: 'https://images.unsplash.com/photo-1442512595331-e89e5040ea51?w=500&h=500&fit=crop', altText: 'Hotel exterior', type: GalleryType.HOTEL },
    { url: 'https://images.unsplash.com/photo-1570129477492-45a003537e1f?w=500&h=500&fit=crop', altText: 'Deluxe room', type: GalleryType.ROOM },
    { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&h=500&fit=crop', altText: 'Modern bedroom', type: GalleryType.ROOM },
    { url: 'https://images.unsplash.com/photo-1519671482677-11fbb00ba884?w=500&h=500&fit=crop', altText: 'Event setup', type: GalleryType.EVENT },
    { url: 'https://images.unsplash.com/photo-1501785888041-af3ee9c470a0?w=500&h=500&fit=crop', altText: 'Conference hall', type: GalleryType.EVENT },
    { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&h=500&fit=crop', altText: 'Swimming pool', type: GalleryType.FACILITY },
    { url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&h=500&fit=crop', altText: 'Spa facility', type: GalleryType.FACILITY },
];

export const seedGallery = async () => {
    console.log(`  └─ Seeding ${galleryImages.length} gallery images...`);

    const results = await Promise.all(galleryImages.map((item) => prisma.gallery.create({ data: item }).catch(() => null)));

    const count = results.filter(Boolean).length;
    console.log(`  ├─ ${count} gallery images created`);
    return results;
};
