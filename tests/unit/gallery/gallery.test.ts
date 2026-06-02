import type {
    CreateGalleryInput,
    GalleryListQuery,
    UpdateGalleryInput,
} from '../../../src/app/modules/event/gallery/gallery.interface';
import { GalleryType, MediaType } from '../../../src/app/modules/event/gallery/gallery.interface';

const mockPrisma = {
    hotel: {
        findUnique: jest.fn(),
    },
    user: {
        findUnique: jest.fn(),
    },
    gallery: {
        count: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

const galleryService = require('../../../src/app/modules/gallery/gallery.service');
const prisma = mockPrisma;

describe('Gallery Service', () => {
    const mockUserId = '11111111-1111-4111-8111-111111111111';
    const mockHotelId = '22222222-2222-4222-8222-222222222222';

    beforeEach(() => {
        jest.clearAllMocks();

        prisma.hotel.findUnique.mockResolvedValue({
            id: mockHotelId,
            name: 'Test Hotel',
            slug: 'test-hotel',
        } as any);

        prisma.user.findUnique.mockResolvedValue({
            id: mockUserId,
            email: 'test@example.com',
        } as any);
    });

    afterAll(async () => {
        jest.restoreAllMocks();
    });

    describe('createGallery', () => {
        it('should create a gallery item successfully', async () => {
            const input: CreateGalleryInput = {
                hotelId: mockHotelId,
                type: GalleryType.HOTEL,
                mediaType: MediaType.IMAGE,
                url: 'https://example.com/image.jpg',
                publicId: 'hotel-builder/image-123',
                caption: 'Beautiful lobby',
                altText: 'Hotel lobby',
            };

            jest.spyOn(prisma.gallery, 'create').mockResolvedValue({
                id: '33333333-3333-4333-8333-333333333333',
                ...input,
                uploadedBy: mockUserId,
                createdAt: new Date(),
                updatedAt: new Date(),
                hotel: {
                    id: mockHotelId,
                    name: 'Test Hotel',
                    slug: 'test-hotel',
                } as any,
                user: {
                    id: mockUserId,
                    firstName: 'Test',
                    lastName: 'User',
                    email: 'test@example.com',
                } as any,
            } as any);

            const result = await galleryService.createGallery(input, mockUserId);

            expect(result).toBeDefined();
            expect(result.type).toBe(GalleryType.HOTEL);
            expect(result.mediaType).toBe(MediaType.IMAGE);
            expect(result.uploadedBy).toBe(mockUserId);
        });

        it('should throw error when hotel does not exist', async () => {
            jest.spyOn(prisma.hotel, 'findUnique').mockResolvedValueOnce(null);

            const input: CreateGalleryInput = {
                hotelId: 'non-existent-id',
                type: GalleryType.HOTEL,
                mediaType: MediaType.IMAGE,
                url: 'https://example.com/image.jpg',
            };

            await expect(galleryService.createGallery(input, mockUserId)).rejects.toThrow(
                'Hotel not found'
            );
        });
    });

    describe('getGalleries', () => {
        it('should retrieve gallery items with pagination', async () => {
            const mockGalleries = [
                {
                    id: '33333333-3333-4333-8333-333333333333',
                    hotelId: mockHotelId,
                    type: GalleryType.HOTEL,
                    mediaType: MediaType.IMAGE,
                    url: 'https://example.com/image1.jpg',
                    publicId: 'hotel-builder/image-1',
                    caption: 'Lobby 1',
                    altText: 'Lobby 1',
                    uploadedBy: mockUserId,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                } as any,
            ];

            jest.spyOn(prisma.gallery, 'findMany').mockResolvedValue(mockGalleries);
            jest.spyOn(prisma.gallery, 'count').mockResolvedValue(1);

            const query: GalleryListQuery = {
                hotelId: mockHotelId,
                page: 1,
                limit: 10,
            };

            const result = await galleryService.getGalleries(query);

            expect(result.items).toHaveLength(1);
            expect(result.pagination.total).toBe(1);
            expect(result.pagination.page).toBe(1);
        });

        it('should filter by type', async () => {
            const query: GalleryListQuery = {
                hotelId: mockHotelId,
                type: GalleryType.ROOM,
                page: 1,
                limit: 10,
            };

            jest.spyOn(prisma.gallery, 'findMany').mockResolvedValue([]);
            jest.spyOn(prisma.gallery, 'count').mockResolvedValue(0);

            const result = await galleryService.getGalleries(query);

            expect(result.items).toHaveLength(0);
            expect(result.pagination.total).toBe(0);
        });
    });

    describe('getGalleryById', () => {
        it('should retrieve a gallery item by ID', async () => {
            const galleryId = '33333333-3333-4333-8333-333333333333';
            const mockGallery = {
                id: galleryId,
                hotelId: mockHotelId,
                type: GalleryType.HOTEL,
                mediaType: MediaType.IMAGE,
                url: 'https://example.com/image.jpg',
                publicId: 'hotel-builder/image-123',
                caption: 'Beautiful lobby',
                altText: 'Hotel lobby',
                uploadedBy: mockUserId,
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any;

            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValue(mockGallery);

            const result = await galleryService.getGalleryById(galleryId);

            expect(result).toBeDefined();
            expect(result.id).toBe(galleryId);
            expect(result.type).toBe(GalleryType.HOTEL);
        });

        it('should throw error when gallery not found', async () => {
            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValueOnce(null);

            await expect(
                galleryService.getGalleryById('non-existent-id')
            ).rejects.toThrow('Gallery not found');
        });
    });

    describe('updateGallery', () => {
        it('should update a gallery item', async () => {
            const galleryId = '33333333-3333-4333-8333-333333333333';
            const updateInput: UpdateGalleryInput = {
                caption: 'Updated caption',
                altText: 'Updated alt text',
            };

            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValueOnce({
                id: galleryId,
                hotelId: mockHotelId,
            } as any);

            jest.spyOn(prisma.gallery, 'update').mockResolvedValue({
                id: galleryId,
                hotelId: mockHotelId,
                type: GalleryType.HOTEL,
                mediaType: MediaType.IMAGE,
                url: 'https://example.com/image.jpg',
                caption: updateInput.caption,
                altText: updateInput.altText,
                uploadedBy: mockUserId,
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any);

            const result = await galleryService.updateGallery(galleryId, updateInput);

            expect(result.caption).toBe(updateInput.caption);
            expect(result.altText).toBe(updateInput.altText);
        });

        it('should throw error when gallery not found', async () => {
            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValueOnce(null);

            const updateInput: UpdateGalleryInput = {
                caption: 'Updated caption',
            };

            await expect(
                galleryService.updateGallery('non-existent-id', updateInput)
            ).rejects.toThrow('Gallery not found');
        });
    });

    describe('deleteGallery', () => {
        it('should delete a gallery item', async () => {
            const galleryId = '33333333-3333-4333-8333-333333333333';
            const mockGallery = {
                id: galleryId,
                publicId: 'hotel-builder/image-123',
            };

            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValueOnce(mockGallery as any);
            jest.spyOn(prisma.gallery, 'delete').mockResolvedValue(mockGallery as any);

            const result = await galleryService.deleteGallery(galleryId);

            expect(result.id).toBe(galleryId);
            expect(result.publicId).toBe(mockGallery.publicId);
        });

        it('should throw error when gallery not found', async () => {
            jest.spyOn(prisma.gallery, 'findUnique').mockResolvedValueOnce(null);

            await expect(galleryService.deleteGallery('non-existent-id')).rejects.toThrow(
                'Gallery not found'
            );
        });
    });

    describe('getGalleriesByType', () => {
        it('should retrieve galleries filtered by type', async () => {
            const mockGalleries = [
                {
                    id: '33333333-3333-4333-8333-333333333333',
                    hotelId: mockHotelId,
                    type: GalleryType.ROOM,
                    mediaType: MediaType.IMAGE,
                    url: 'https://example.com/room1.jpg',
                } as any,
            ];

            jest.spyOn(prisma.gallery, 'findMany').mockResolvedValue(mockGalleries);

            const result = await galleryService.getGalleriesByType(mockHotelId, GalleryType.ROOM, 5);

            expect(result).toHaveLength(1);
            expect(result[0]!.type).toBe(GalleryType.ROOM);
        });
    });

    describe('countGalleriesByHotel', () => {
        it('should count galleries for a hotel', async () => {
            jest.spyOn(prisma.gallery, 'count').mockResolvedValue(5);

            const result = await galleryService.countGalleriesByHotel(mockHotelId);

            expect(result).toBe(5);
        });
    });
});
