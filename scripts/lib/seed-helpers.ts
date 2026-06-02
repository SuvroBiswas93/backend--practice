import type { PrismaClient } from '../../src/generated/prisma/client';
import type { DemoRoomPhoto, DemoRoomSeed } from './demo-rooms';
import { DEMO_RATE_PLANS } from './demo-rooms';

type PrismaLike = Pick<PrismaClient, 'roomPhoto' | 'ratePlan'>;

export const seedRoomPhotos = async (
    prisma: PrismaLike,
    roomId: string,
    photos: DemoRoomPhoto[],
): Promise<number> => {
    await prisma.roomPhoto.deleteMany({ where: { roomId } });
    if (photos.length === 0) return 0;

    await prisma.roomPhoto.createMany({
        data: photos.map((photo) => ({
            roomId,
            url: photo.url,
            thumbnailUrl: photo.thumbnailUrl ?? null,
            caption: photo.caption ?? null,
            sortOrder: photo.sortOrder,
        })),
    });

    return photos.length;
};

export const seedRoomRatePlans = async (
    prisma: PrismaLike,
    roomId: string,
): Promise<number> => {
    let count = 0;

    for (const template of DEMO_RATE_PLANS) {
        const existing = await prisma.ratePlan.findFirst({
            where: { roomTypeId: roomId, name: template.name },
        });

        if (!existing) {
            await prisma.ratePlan.create({
                data: {
                    roomTypeId: roomId,
                    name: template.name,
                    description: template.description,
                    priceFactor: template.priceFactor,
                    isActive: true,
                },
            });
        }

        count += 1;
    }

    return count;
};

export const buildRoomUpsertData = (hotelId: string, room: DemoRoomSeed) => ({
    hotelId,
    slug: room.slug,
    name: room.name,
    shortDescription: room.shortDescription,
    description: room.description,
    pricePerNight: room.pricePerNight,
    cleaningFee: room.cleaningFee,
    serviceFee: room.serviceFee,
    maxGuests: room.maxGuests,
    maxAdults: room.maxAdults,
    maxChildren: room.maxChildren,
    sizeSqm: room.sizeSqm,
    bedType: room.bedType,
    bedCount: room.bedCount,
    amenities: [...room.amenities],
    isActive: true,
    sortOrder: room.sortOrder,
});
