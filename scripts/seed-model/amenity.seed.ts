import { prisma } from '../../src/lib/prisma';
import type { AmenityCategory } from '../../src/generated/prisma/enums';

interface AmenitySeed {
    name: string;
    slug: string;
    icon?: string;
    category: AmenityCategory;
}

const amenities: AmenitySeed[] = [
    // ROOM
    { name: 'Wi-Fi', slug: 'wi-fi', icon: 'wifi', category: 'ROOM' },
    { name: 'High-Speed Internet', slug: 'high-speed-internet', icon: 'ethernet', category: 'ROOM' },
    { name: 'Smart TV', slug: 'smart-tv', icon: 'tv', category: 'ROOM' },
    { name: 'Air Conditioning', slug: 'air-conditioning', icon: 'snowflake', category: 'ROOM' },
    { name: 'Heating', slug: 'heating', icon: 'flame', category: 'ROOM' },
    { name: 'Blackout Curtains', slug: 'blackout-curtains', icon: 'curtain', category: 'ROOM' },
    { name: 'Premium Bedding', slug: 'premium-bedding', icon: 'bed', category: 'ROOM' },
    { name: 'In-Room Safe', slug: 'in-room-safe', icon: 'lock', category: 'ROOM' },
    { name: 'Mini Bar', slug: 'mini-bar', icon: 'glass-water', category: 'ROOM' },
    { name: 'Coffee Machine', slug: 'coffee-machine', icon: 'coffee', category: 'ROOM' },
    { name: 'Electric Kettle', slug: 'electric-kettle', icon: 'kettle', category: 'ROOM' },
    { name: 'Work Desk', slug: 'work-desk', icon: 'monitor', category: 'ROOM' },
    { name: 'Ergonomic Chair', slug: 'ergonomic-chair', icon: 'armchair', category: 'ROOM' },
    { name: 'Iron & Ironing Board', slug: 'iron-ironing-board', icon: 'shirt', category: 'ROOM' },

    // BATHROOM
    { name: 'Rain Shower', slug: 'rain-shower', icon: 'droplets', category: 'BATHROOM' },
    { name: 'Bathtub', slug: 'bathtub', icon: 'bath', category: 'BATHROOM' },
    { name: 'Luxury Toiletries', slug: 'luxury-toiletries', icon: 'sparkles', category: 'BATHROOM' },
    { name: 'Bathrobes & Slippers', slug: 'bathrobes-slippers', icon: 'shirt', category: 'BATHROOM' },
    { name: 'Hair Dryer', slug: 'hair-dryer', icon: 'wind', category: 'BATHROOM' },

    // HOTEL
    { name: 'City View', slug: 'city-view', icon: 'building', category: 'HOTEL' },
    { name: 'Ocean View', slug: 'ocean-view', icon: 'waves', category: 'HOTEL' },
    { name: 'Garden View', slug: 'garden-view', icon: 'trees', category: 'HOTEL' },
    { name: 'Mountain View', slug: 'mountain-view', icon: 'mountain', category: 'HOTEL' },
    { name: 'Panoramic View', slug: 'panoramic-view', icon: 'eye', category: 'HOTEL' },

    // FOOD
    { name: 'Room Service', slug: 'room-service', icon: 'concierge-bell', category: 'FOOD' },
    { name: 'Breakfast Included', slug: 'breakfast-included', icon: 'utensils', category: 'FOOD' },
    { name: 'Butler Service', slug: 'butler-service', icon: 'badge', category: 'FOOD' },
    { name: 'Personal Chef', slug: 'personal-chef', icon: 'chef-hat', category: 'FOOD' },

    // SAFETY
    { name: 'Fire Alarm', slug: 'fire-alarm', icon: 'bell', category: 'SAFETY' },
    { name: 'Smoke Detector', slug: 'smoke-detector', icon: 'shield', category: 'SAFETY' },
    { name: '24/7 Security', slug: 'security-24-7', icon: 'shield-check', category: 'SAFETY' },

    // WELLNESS
    { name: 'Jacuzzi', slug: 'jacuzzi', icon: 'hot-tub', category: 'WELLNESS' },
    { name: 'Private Pool', slug: 'private-pool', icon: 'waves', category: 'WELLNESS' },
    { name: 'Sauna', slug: 'sauna', icon: 'thermometer', category: 'WELLNESS' },

    // ENTERTAINMENT
    { name: 'Game Console', slug: 'game-console', icon: 'gamepad', category: 'ENTERTAINMENT' },
    { name: 'Sound System', slug: 'sound-system', icon: 'speaker', category: 'ENTERTAINMENT' },

    // BUSINESS
    { name: 'Printer Access', slug: 'printer-access', icon: 'printer', category: 'BUSINESS' },
    { name: 'Meeting Room Access', slug: 'meeting-room-access', icon: 'users', category: 'BUSINESS' },

    // ACCESSIBILITY
    { name: 'Wheelchair Accessible', slug: 'wheelchair-accessible', icon: 'accessibility', category: 'ACCESSIBILITY' },
    { name: 'Elevator Access', slug: 'elevator-access', icon: 'arrow-up', category: 'ACCESSIBILITY' },
];

export const seedAmenities = async () => {
    console.log(`  └─ Seeding ${amenities.length} amenities...`);

    const results = await Promise.all(
        amenities.map((a) =>
            prisma.amenity.upsert({
                where: { slug: a.slug },
                update: { name: a.name, icon: a.icon ?? null, category: a.category },
                create: { name: a.name, slug: a.slug, icon: a.icon ?? null, category: a.category },
            }),
        ),
    );

    console.log(`  ├─ ${results.length} amenities upserted`);
    return results;
};
