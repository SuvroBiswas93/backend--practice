// ═══════════════════════════════════════════════════════════════════════════════════
// Room Service — Unit Tests
// ═══════════════════════════════════════════════════════════════════════════════════
// Tests business logic for:
//   - createRoom:   slug generation, field mapping, Decimal conversion
//   - updateRoom:   field updates, slug regeneration on name change
//   - toggleRoomStatus: status transitions ACTIVE ↔ INACTIVE
//   - deleteRoom:   booking conflict check, room deletion
//   - getRoomById:  single room retrieval
//   - getRoomsForList: sorted room list
//   - photo operations: CRUD, reorder
// ═══════════════════════════════════════════════════════════════════════════════════

// ---------- mocks ----------
// Mock prisma before anything else imports the real module
const mockPrisma = {
    room: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    },
    roomPhoto: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        aggregate: jest.fn(),
    },
    hotel: { findUnique: jest.fn(), upsert: jest.fn() },
    user: { upsert: jest.fn() },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

// Mock supabase — room service uses it for photo storage ops
jest.mock('@config/supabase.config', () => ({
    supabase: {
        storage: {
            from: jest.fn(() => ({
                upload: jest.fn().mockResolvedValue({ error: null }),
                getPublicUrl: jest.fn().mockReturnValue({
                    data: { publicUrl: 'https://supabase.co/room-photos/test.jpg' },
                }),
                remove: jest.fn().mockResolvedValue({ error: null }),
            })),
        },
    },
}));

import {
    createRoom,
    getRoomsForList,
    getRoomById,
    updateRoom,
    toggleRoomStatus,
    deleteRoom,
    uploadRoomPhoto,
    reorderRoomPhotos,
    deleteRoomPhoto,
    getRoomPhotos,
} from '@modules/room/room.service';

// ---------- helpers ----------
const baseInput = {
    name: 'Deluxe Room',
    pricePerNight: 200,
    maxGuests: 2,
    maxAdults: 2,
    maxChildren: 0,
};

const mockRoomRecord = {
    id: 'room-uuid-1',
    hotelId: 'hotel-uuid-1',
    slug: 'deluxe-room',
    name: 'Deluxe Room',
    description: null,
    shortDescription: null,
    pricePerNight: '200.00',
    cleaningFee: null,
    serviceFee: null,
    maxGuests: 2,
    maxAdults: 2,
    maxChildren: 0,
    minStay: 1,
    maxStay: 30,
    sizeSqm: null,
    checkInTime: null,
    checkOutTime: null,
    bedType: null,
    bedCount: 1,
    amenities: [],
    photos: [],
    isActive: true,
    status: 'ACTIVE',
    sortOrder: 0,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    bookings: [],
};

// ---------- suite ----------
describe('RoomService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // ─── createRoom ────────────────────────────────────────────────────
    describe('createRoom', () => {
        it('should create a room with a generated slug from the name', async () => {
            mockPrisma.room.create.mockResolvedValue(mockRoomRecord);

            const result = await createRoom('hotel-uuid-1', baseInput);

            expect(mockPrisma.room.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        hotelId: 'hotel-uuid-1',
                        slug: 'deluxe-room',
                        name: 'Deluxe Room',
                        pricePerNight: 200,
                        status: 'ACTIVE',
                    }),
                }),
            );
            expect(result.id).toBe('room-uuid-1');
            expect(result.slug).toBe('deluxe-room');
        });

        it('should convert pricePerNight Decimal to a number', async () => {
            mockPrisma.room.create.mockResolvedValue({
                ...mockRoomRecord,
                pricePerNight: '150.50',
            });

            const result = await createRoom('hotel-uuid-1', {
                ...baseInput,
                pricePerNight: 150.50,
            });

            expect(result.pricePerNight).toBe(150.5);
        });

        it('should default status to ACTIVE when not provided', async () => {
            mockPrisma.room.create.mockResolvedValue(mockRoomRecord);

            await createRoom('hotel-uuid-1', baseInput);

            expect(mockPrisma.room.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ status: 'ACTIVE' }),
                }),
            );
        });
    });

    // ─── getRoomsForList ───────────────────────────────────────────────
    describe('getRoomsForList', () => {
        it('should return a list of rooms ordered by sortOrder', async () => {
            mockPrisma.room.findMany.mockResolvedValue([mockRoomRecord]);

            const result = await getRoomsForList('hotel-uuid-1');

            expect(mockPrisma.room.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    orderBy: { sortOrder: 'asc' },
                }),
            );
            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({
                id: 'room-uuid-1',
                name: 'Deluxe Room',
            });
        });
    });

    // ─── getRoomById ───────────────────────────────────────────────────
    describe('getRoomById', () => {
        it('should return the room when found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);

            const result = await getRoomById('hotel-uuid-1', 'room-uuid-1');

            expect(result).not.toBeNull();
            expect(result!.id).toBe('room-uuid-1');
        });

        it('should return null when room is not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            const result = await getRoomById('hotel-uuid-1', 'nonexistent');

            expect(result).toBeNull();
        });

        it('should scope the query by hotelId', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await getRoomById('hotel-uuid-2', 'room-uuid-1');

            expect(mockPrisma.room.findFirst).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { id: 'room-uuid-1', hotelId: 'hotel-uuid-2' },
                }),
            );
        });
    });

    // ─── updateRoom ────────────────────────────────────────────────────
    describe('updateRoom', () => {
        it('should update a room and regenerate slug when name changes', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            const updatedRecord = {
                ...mockRoomRecord,
                name: 'Deluxe Suite',
                slug: 'deluxe-suite',
            };
            mockPrisma.room.update.mockResolvedValue(updatedRecord);

            const result = await updateRoom('hotel-uuid-1', 'room-uuid-1', {
                name: 'Deluxe Suite',
            });

            expect(mockPrisma.room.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        name: 'Deluxe Suite',
                        slug: 'deluxe-suite',
                    }),
                }),
            );
            expect(result.name).toBe('Deluxe Suite');
            expect(result.slug).toBe('deluxe-suite');
        });

        it('should throw when room is not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                updateRoom('hotel-uuid-1', 'nonexistent', { name: 'New' }),
            ).rejects.toThrow('Room not found or access denied');
        });
    });

    // ─── toggleRoomStatus ──────────────────────────────────────────────
    describe('toggleRoomStatus', () => {
        it('should update room status to INACTIVE', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            const inactiveRecord = { ...mockRoomRecord, status: 'INACTIVE' };
            mockPrisma.room.update.mockResolvedValue(inactiveRecord);

            const result = await toggleRoomStatus('hotel-uuid-1', 'room-uuid-1', 'INACTIVE');

            expect(mockPrisma.room.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ status: 'INACTIVE' }),
                }),
            );
            expect(result.status).toBe('INACTIVE');
        });
    });

    // ─── deleteRoom ────────────────────────────────────────────────────
    describe('deleteRoom', () => {
        it('should delete a room when there are no active bookings', async () => {
            mockPrisma.room.findFirst.mockResolvedValue({
                ...mockRoomRecord,
                bookings: [],
            });
            mockPrisma.roomPhoto.findMany.mockResolvedValue([]);
            mockPrisma.room.delete.mockResolvedValue(mockRoomRecord);

            await deleteRoom('hotel-uuid-1', 'room-uuid-1');

            expect(mockPrisma.room.delete).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: 'room-uuid-1' } }),
            );
        });

        it('should throw 409 when room has active bookings', async () => {
            mockPrisma.room.findFirst.mockResolvedValue({
                ...mockRoomRecord,
                bookings: [{ id: 'booking-1' }],
            });

            await expect(
                deleteRoom('hotel-uuid-1', 'room-uuid-1'),
            ).rejects.toThrow('Cannot delete room with active bookings');
        });

        it('should throw when room is not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                deleteRoom('hotel-uuid-1', 'nonexistent'),
            ).rejects.toThrow('Room not found or access denied');
        });
    });

    // ─── uploadRoomPhoto ───────────────────────────────────────────────
    describe('uploadRoomPhoto', () => {
        it('should upload file to supabase and create a RoomPhoto record', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.roomPhoto.aggregate.mockResolvedValue({ _max: { sortOrder: 2 } });
            mockPrisma.roomPhoto.create.mockResolvedValue({
                id: 'photo-uuid-1',
                roomId: 'room-uuid-1',
                url: 'https://supabase.co/room-photos/test.jpg',
                storagePath: 'rooms/room-uuid-1/file.jpg',
                thumbnailUrl: null,
                caption: 'Nice view',
                sortOrder: 3,
                createdAt: new Date(),
            });

            const result = await uploadRoomPhoto(
                'hotel-uuid-1',
                'room-uuid-1',
                Buffer.from('test'),
                'image/jpeg',
                'photo.jpg',
                'Nice view',
            );

            expect(result.sortOrder).toBe(3);
            expect(result.caption).toBe('Nice view');
            expect(result.url).toContain('supabase.co');
        });

        it('should throw when room is not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(null);

            await expect(
                uploadRoomPhoto('hotel-uuid-1', 'bad-id', Buffer.from(''), 'image/jpeg', 'x.jpg'),
            ).rejects.toThrow('Room not found or access denied');
        });
    });

    // ─── reorderRoomPhotos ─────────────────────────────────────────────
    describe('reorderRoomPhotos', () => {
        it('should update sortOrder for each photo and return sorted list', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.roomPhoto.update.mockResolvedValue({});
            mockPrisma.roomPhoto.findMany.mockResolvedValue([
                { id: 'p1', roomId: 'room-uuid-1', url: 'a.jpg', sortOrder: 0, storagePath: null, thumbnailUrl: null, caption: null, createdAt: new Date() },
                { id: 'p2', roomId: 'room-uuid-1', url: 'b.jpg', sortOrder: 1, storagePath: null, thumbnailUrl: null, caption: null, createdAt: new Date() },
            ]);

            const result = await reorderRoomPhotos('hotel-uuid-1', 'room-uuid-1', {
                photos: [
                    { id: 'p1', sortOrder: 1 },
                    { id: 'p2', sortOrder: 0 },
                ],
            });

            expect(mockPrisma.roomPhoto.update).toHaveBeenCalledTimes(2);
            expect(result).toHaveLength(2);
            expect(result[0].sortOrder).toBe(0);
        });
    });

    // ─── deleteRoomPhoto ───────────────────────────────────────────────
    describe('deleteRoomPhoto', () => {
        it('should delete photo from storage and database', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.roomPhoto.findFirst.mockResolvedValue({
                id: 'photo-uuid-1',
                roomId: 'room-uuid-1',
                storagePath: 'rooms/room-uuid-1/file.jpg',
            });
            mockPrisma.roomPhoto.delete.mockResolvedValue({});

            await deleteRoomPhoto('hotel-uuid-1', 'room-uuid-1', 'photo-uuid-1');

            expect(mockPrisma.roomPhoto.delete).toHaveBeenCalledWith(
                expect.objectContaining({ where: { id: 'photo-uuid-1' } }),
            );
        });

        it('should throw when photo is not found', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.roomPhoto.findFirst.mockResolvedValue(null);

            await expect(
                deleteRoomPhoto('hotel-uuid-1', 'room-uuid-1', 'bad-photo'),
            ).rejects.toThrow('Photo not found');
        });
    });

    // ─── getRoomPhotos ─────────────────────────────────────────────────
    describe('getRoomPhotos', () => {
        it('should return photos sorted by sortOrder', async () => {
            mockPrisma.room.findFirst.mockResolvedValue(mockRoomRecord);
            mockPrisma.roomPhoto.findMany.mockResolvedValue([
                { id: 'p1', roomId: 'room-uuid-1', url: 'a.jpg', sortOrder: 0, storagePath: null, thumbnailUrl: null, caption: null, createdAt: new Date() },
                { id: 'p2', roomId: 'room-uuid-1', url: 'b.jpg', sortOrder: 1, storagePath: null, thumbnailUrl: null, caption: null, createdAt: new Date() },
            ]);

            const result = await getRoomPhotos('hotel-uuid-1', 'room-uuid-1');

            expect(result).toHaveLength(2);
            expect(result[0].sortOrder).toBe(0);
            expect(result[1].sortOrder).toBe(1);
        });
    });
});
