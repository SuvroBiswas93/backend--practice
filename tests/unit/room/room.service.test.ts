// ═══════════════════════════════════════════════════════════════════════════════════
// Room Service — Unit Tests
// ═══════════════════════════════════════════════════════════════════════════════════
// Tests business logic for:
//   - RoomType CRUD: create, list, get by id, update, delete (with reservation check)
//   - Amenity listing + RoomType-Amenity management
//   - Room CRUD: create, list by type, get by id, update, delete (with reservation check)
//   - Image operations: upload (Supabase), list, delete
// ═══════════════════════════════════════════════════════════════════════════════════

// ---------- mocks ----------
const mockPrisma = {
    roomType: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findUnique: jest.fn(),
    },
    room: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    roomTypeAmenity: {
        create: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
    },
    amenity: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
    },
    image: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        delete: jest.fn(),
    },
    hotel: { findUnique: jest.fn(), upsert: jest.fn() },
    user: { upsert: jest.fn() },
    staffMember: { upsert: jest.fn() },
};

jest.doMock('@/lib/prisma', () => ({ prisma: mockPrisma }));

const mockStorageFrom = {
    upload: jest.fn().mockResolvedValue({ error: null }),
    getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://supabase.co/room-images/test.jpg' } }),
};

jest.doMock('@config/supabase.config', () => ({
    supabase: {
        storage: {
            from: jest.fn(() => mockStorageFrom),
        },
    },
}));

const { prisma } = require('@/lib/prisma');
const rootService = require('../../../src/app/modules/room/root/room-type.service');
const amenityService = require('../../../src/app/modules/room/amenity/amenity.service');
const roomUnitService = require('../../../src/app/modules/room/room-unit/room-unit.service');
const imageService = require('../../../src/app/modules/room/image/image.service');
const roomService = { ...rootService, ...amenityService, ...roomUnitService, ...imageService };

const hotelId = '11111111-1111-4111-8111-111111111111';
const roomTypeId = '22222222-2222-4222-8222-222222222222';
const roomId = '33333333-3333-4333-8333-333333333333';
const amenityId = '44444444-4444-4444-8444-444444444444';
const imageId = '55555555-5555-4555-8555-555555555555';

const mockRoomTypeRecord = {
    id: roomTypeId,
    hotelId,
    name: 'Deluxe',
    slug: 'deluxe',
    sizeSqf: 450,
    pax: 3,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    amenities: [],
    rooms: [],
    _count: { rooms: 0, amenities: 0 },
};

const mockRoomRecord = {
    id: roomId,
    roomTypeId,
    number: '101',
    floor: 1,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
};

describe('RoomService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createRoomType', () => {
        it('creates a room type with generated slug', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);
            mockPrisma.roomType.create.mockResolvedValue(mockRoomTypeRecord);

            const result = await roomService.createRoomType(hotelId, { name: 'Deluxe', pax: 3, sizeSqf: 450 });

            expect(mockPrisma.roomType.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ hotelId, name: 'Deluxe', slug: 'deluxe', pax: 3 }),
                }),
            );
            expect(result.id).toBe(roomTypeId);
            expect(result.slug).toBe('deluxe');
        });

        it('appends suffix on slug collision', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue({ slug: 'deluxe' } as any);
            mockPrisma.roomType.findMany.mockResolvedValue([{ slug: 'deluxe' }, { slug: 'deluxe-1' }]);
            mockPrisma.roomType.create.mockResolvedValue({ ...mockRoomTypeRecord, slug: 'deluxe-2' });

            const result = await roomService.createRoomType(hotelId, { name: 'Deluxe', pax: 2 });

            expect(mockPrisma.roomType.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ slug: 'deluxe-2' }),
                }),
            );
            expect(result.slug).toBe('deluxe-2');
        });

        it('creates room type without sizeSqf', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);
            mockPrisma.roomType.create.mockResolvedValue({ ...mockRoomTypeRecord, sizeSqf: null });

            const result = await roomService.createRoomType(hotelId, { name: 'Standard', pax: 2 });

            expect(result.sizeSqf).toBeNull();
        });
    });

    describe('getRoomTypes', () => {
        it('returns room types ordered by name', async () => {
            mockPrisma.roomType.findMany.mockResolvedValue([mockRoomTypeRecord]);

            const result = await roomService.getRoomTypes(hotelId);

            expect(mockPrisma.roomType.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ orderBy: { name: 'asc' } }),
            );
            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({ id: roomTypeId, name: 'Deluxe' });
        });

        it('returns thumbnailUrl from first room image', async () => {
            const recordWithImage = {
                ...mockRoomTypeRecord,
                rooms: [{ images: [{ url: 'https://example.com/thumb.jpg' }] }],
            };
            mockPrisma.roomType.findMany.mockResolvedValue([recordWithImage]);

            const result = await roomService.getRoomTypes(hotelId);

            expect(result[0].thumbnailUrl).toBe('https://example.com/thumb.jpg');
        });
    });

    describe('getRoomTypeById', () => {
        it('returns room type when found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);

            const result = await roomService.getRoomTypeById(hotelId, roomTypeId);

            expect(result).not.toBeNull();
            expect(result!.id).toBe(roomTypeId);
        });

        it('returns null when not found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);

            const result = await roomService.getRoomTypeById(hotelId, 'nonexistent');

            expect(result).toBeNull();
        });

        it('scopes by hotelId', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);

            await roomService.getRoomTypeById('other-hotel', roomTypeId);

            expect(mockPrisma.roomType.findFirst).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: roomTypeId, hotelId: 'other-hotel' } }),
            );
        });
    });

    describe('updateRoomType', () => {
        it('updates room type fields', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.roomType.update.mockResolvedValue({ ...mockRoomTypeRecord, name: 'Deluxe Suite', pax: 4 });

            const result = await roomService.updateRoomType(hotelId, roomTypeId, { name: 'Deluxe Suite', pax: 4 });

            expect(mockPrisma.roomType.update).toHaveBeenCalled();
            expect(result.name).toBe('Deluxe Suite');
            expect(result.pax).toBe(4);
        });

        it('regenerates slug when name changes', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.roomType.findMany.mockResolvedValue([]);
            mockPrisma.roomType.update.mockResolvedValue({ ...mockRoomTypeRecord, name: 'Premium', slug: 'premium' });

            const result = await roomService.updateRoomType(hotelId, roomTypeId, { name: 'Premium' });

            expect(result.slug).toBe('premium');
        });

        it('throws when room type not found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);

            await expect(
                roomService.updateRoomType(hotelId, 'nonexistent', { name: 'New' }),
            ).rejects.toThrow('Room type not found or access denied');
        });
    });

    describe('deleteRoomType', () => {
        it('deletes room type when no active reservations', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue({
                ...mockRoomTypeRecord,
                rooms: [{ reservationRooms: [] }],
            });
            mockPrisma.roomType.delete.mockResolvedValue(mockRoomTypeRecord);

            await roomService.deleteRoomType(hotelId, roomTypeId);

            expect(mockPrisma.roomType.delete).toHaveBeenCalledWith({ where: { id: roomTypeId } });
        });

        it('throws 409 when room type has active reservations', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue({
                ...mockRoomTypeRecord,
                rooms: [{ reservationRooms: [{ id: 'res-1' }] }],
            });

            await expect(
                roomService.deleteRoomType(hotelId, roomTypeId),
            ).rejects.toThrow('Cannot delete room type with active reservations');
        });

        it('throws when room type not found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(null);

            await expect(
                roomService.deleteRoomType(hotelId, 'nonexistent'),
            ).rejects.toThrow('Room type not found or access denied');
        });
    });

    describe('listAmenities', () => {
        it('returns amenities ordered by category and name', async () => {
            mockPrisma.amenity.findMany.mockResolvedValue([
                { id: amenityId, name: 'Wi-Fi', slug: 'wi-fi', icon: null, category: 'Technology' },
            ]);

            const result = await roomService.listAmenities();

            expect(mockPrisma.amenity.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ orderBy: [{ category: 'asc' }, { name: 'asc' }] }),
            );
            expect(result).toHaveLength(1);
        });
    });

    describe('addAmenityToRoomType', () => {
        it('adds amenity to room type', async () => {
            const amenity = { id: amenityId, name: 'Wi-Fi', slug: 'wi-fi', icon: null, category: 'Technology' };
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.amenity.findUnique.mockResolvedValue(amenity);
            mockPrisma.roomTypeAmenity.create.mockResolvedValue({
                id: 'link-1', roomTypeId, amenityId, amenity,
            });

            const result = await roomService.addAmenityToRoomType(hotelId, roomTypeId, amenityId);

            expect(result.amenity.name).toBe('Wi-Fi');
        });

        it('throws when amenity not found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.amenity.findUnique.mockResolvedValue(null);

            await expect(
                roomService.addAmenityToRoomType(hotelId, roomTypeId, 'nonexistent'),
            ).rejects.toThrow('Amenity not found');
        });
    });

    describe('removeAmenityFromRoomType', () => {
        it('removes amenity link', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.roomTypeAmenity.findUnique.mockResolvedValue({ id: 'link-1', roomTypeId, amenityId });

            await roomService.removeAmenityFromRoomType(hotelId, roomTypeId, amenityId);

            expect(mockPrisma.roomTypeAmenity.delete).toHaveBeenCalledWith({ where: { id: 'link-1' } });
        });

        it('throws when link not found', async () => {
            mockPrisma.roomType.findFirst.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.roomTypeAmenity.findUnique.mockResolvedValue(null);

            await expect(
                roomService.removeAmenityFromRoomType(hotelId, roomTypeId, amenityId),
            ).rejects.toThrow('Amenity link not found');
        });
    });

    describe('createRoom', () => {
        it('creates a room under a room type', async () => {
            mockPrisma.roomType.findUnique.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.room.findFirst.mockResolvedValue(null);
            mockPrisma.room.create.mockResolvedValue(mockRoomRecord);

            const result = await roomService.createRoom(roomTypeId, { number: '101', floor: 1 });

            expect(result.number).toBe('101');
            expect(result.floor).toBe(1);
        });

        it('throws when room type not found', async () => {
            mockPrisma.roomType.findUnique.mockResolvedValue(null);

            await expect(
                roomService.createRoom('nonexistent', { number: '101', floor: 1 }),
            ).rejects.toThrow('Room type not found');
        });

        it('throws on duplicate room number', async () => {
            mockPrisma.roomType.findUnique.mockResolvedValue(mockRoomTypeRecord);
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);

            await expect(
                roomService.createRoom(roomTypeId, { number: '101', floor: 1 }),
            ).rejects.toThrow('already exists');
        });
    });

    describe('getRoomsByType', () => {
        it('returns rooms ordered by floor and number', async () => {
            mockPrisma.room.findMany.mockResolvedValue([mockRoomRecord]);

            const result = await roomService.getRoomsByType(roomTypeId);

            expect(mockPrisma.room.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ orderBy: [{ floor: 'asc' }, { number: 'asc' }] }),
            );
            expect(result).toHaveLength(1);
        });
    });

    describe('getRoomById', () => {
        it('returns room when found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);

            const result = await roomService.getRoomById(hotelId, roomId);

            expect(result).not.toBeNull();
            expect(result!.id).toBe(roomId);
        });

        it('returns null when not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            const result = await roomService.getRoomById(hotelId, 'nonexistent');

            expect(result).toBeNull();
        });

        it('scopes by hotelId', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await roomService.getRoomById(hotelId, roomId);

            expect(mockPrisma.room.findFirst).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: roomId, roomType: { hotelId } } }),
            );
        });
    });

    describe('updateRoom', () => {
        it('updates room fields', async () => {
            mockPrisma.room.findFirst
                .mockResolvedValueOnce(mockRoomRecord)
                .mockResolvedValueOnce(null);
            mockPrisma.room.update.mockResolvedValue({ ...mockRoomRecord, number: '102', floor: 2 });

            const result = await roomService.updateRoom(hotelId, roomId, { number: '102', floor: 2 });

            expect(result.number).toBe('102');
            expect(result.floor).toBe(2);
        });

        it('throws when room not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                roomService.updateRoom(hotelId, 'nonexistent', { number: '102' }),
            ).rejects.toThrow('Room not found or access denied');
        });

        it('throws on duplicate number within same room type', async () => {
            mockPrisma.room.findFirst
                .mockResolvedValueOnce(mockRoomRecord)
                .mockResolvedValueOnce({ id: 'other-room', roomTypeId, number: '102' });

            await expect(
                roomService.updateRoom(hotelId, roomId, { number: '102' }),
            ).rejects.toThrow('already exists');
        });
    });

    describe('deleteRoom', () => {
        it('deletes room when no active reservations', async () => {
            mockPrisma.room.findFirst.mockResolvedValue({ ...mockRoomRecord, reservationRooms: [] });
            mockPrisma.room.delete.mockResolvedValue(mockRoomRecord);

            await roomService.deleteRoom(hotelId, roomId);

            expect(mockPrisma.room.delete).toHaveBeenCalledWith({ where: { id: roomId } });
        });

        it('throws 409 when room has active reservations', async () => {
            mockPrisma.room.findFirst.mockResolvedValue({
                ...mockRoomRecord,
                reservationRooms: [{ id: 'res-1' }],
            });

            await expect(
                roomService.deleteRoom(hotelId, roomId),
            ).rejects.toThrow('Cannot delete room with active reservations');
        });

        it('throws when room not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                roomService.deleteRoom(hotelId, 'nonexistent'),
            ).rejects.toThrow('Room not found or access denied');
        });
    });

    describe('uploadRoomImage', () => {
        it('uploads image to supabase and creates record', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.image.create.mockResolvedValue({
                id: imageId, url: 'https://supabase.co/room-images/test.jpg', roomId,
            });

            const result = await roomService.uploadRoomImage(
                hotelId, roomId, Buffer.from('test'), 'image/jpeg', 'photo.jpg',
            );

            expect(result).toMatchObject({ id: imageId, roomId });
        });

        it('throws when room not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                roomService.uploadRoomImage(hotelId, 'bad-id', Buffer.from(''), 'image/jpeg', 'x.jpg'),
            ).rejects.toThrow('Room not found or access denied');
        });
    });

    describe('getRoomImages', () => {
        it('returns images for a room', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.image.findMany.mockResolvedValue([
                { id: imageId, url: 'https://supabase.co/img.jpg', roomId },
            ]);

            const result = await roomService.getRoomImages(hotelId, roomId);

            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(imageId);
        });
    });

    describe('deleteRoomImage', () => {
        it('deletes image', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.image.findFirst.mockResolvedValue({ id: imageId, roomId });
            mockPrisma.image.delete.mockResolvedValue({});

            await roomService.deleteRoomImage(hotelId, roomId, imageId);

            expect(mockPrisma.image.delete).toHaveBeenCalledWith({ where: { id: imageId } });
        });

        it('throws when image not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.image.findFirst.mockResolvedValue(null);

            await expect(
                roomService.deleteRoomImage(hotelId, roomId, 'bad-id'),
            ).rejects.toThrow('Image not found');
        });
    });
});
