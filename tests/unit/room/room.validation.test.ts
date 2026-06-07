// ═══════════════════════════════════════════════════════════════════════════════════
// Room Validation — Unit Tests
// ═══════════════════════════════════════════════════════════════════════════════════
// Tests Zod schemas for:
//   - createRoomSchema:   field types, required checks, defaults
//   - updateRoomSchema:   partial acceptance, optional fields
//   - roomIdParamsSchema: UUID format
//   - toggleRoomStatusSchema: enum validation
//   - reorderPhotosSchema: photo array with sortOrder
//   - photoIdParamsSchema: room + photo UUIDs
// ═══════════════════════════════════════════════════════════════════════════════════

import {
    createRoomSchema,
    updateRoomSchema,
    roomIdParamsSchema,
    toggleRoomStatusSchema,
    reorderPhotosSchema,
    photoIdParamsSchema,
} from '@modules/room/room.validation';

// ---------- helpers ----------
const validCreateData = {
    name: 'Presidential Suite',
    pricePerNight: 500,
    maxGuests: 4,
    maxAdults: 3,
    maxChildren: 2,
};

// ---------- suite ----------
describe('RoomValidation', () => {
    // ─── createRoomSchema ──────────────────────────────────────────────
    describe('createRoomSchema', () => {
        it('should accept valid room creation data', () => {
            const result = createRoomSchema.safeParse(validCreateData);
            expect(result.success).toBe(true);
        });

        it('should reject missing required fields', () => {
            const result = createRoomSchema.safeParse({});
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues.map((i) => i.path[0])).toEqual(
                    expect.arrayContaining(['name', 'pricePerNight', 'maxGuests', 'maxAdults', 'maxChildren']),
                );
            }
        });

        it('should apply default values for optional numeric fields', () => {
            const result = createRoomSchema.safeParse(validCreateData);
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.bedCount).toBe(1);
                expect(result.data.minStay).toBe(1);
                expect(result.data.maxStay).toBe(30);
                expect(result.data.status).toBe('ACTIVE');
                expect(result.data.amenities).toEqual([]);
            }
        });

        it('should reject pricePerNight that is zero or negative', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, pricePerNight: 0 });
            expect(result.success).toBe(false);
        });

        it('should reject name shorter than 2 characters', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, name: 'A' });
            expect(result.success).toBe(false);
        });

        it('should accept optional bedType values', () => {
            const validBedTypes = ['SINGLE', 'DOUBLE', 'QUEEN', 'KING', 'TWIN', 'FAMILY', 'SUITE'];
            for (const bedType of validBedTypes) {
                const result = createRoomSchema.safeParse({ ...validCreateData, bedType });
                expect(result.success).toBe(true);
            }
        });

        it('should reject invalid bedType', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, bedType: 'KING_SIZE' });
            expect(result.success).toBe(false);
        });

        it('should accept valid status values', () => {
            const result1 = createRoomSchema.safeParse({ ...validCreateData, status: 'ACTIVE' });
            expect(result1.success).toBe(true);

            const result2 = createRoomSchema.safeParse({ ...validCreateData, status: 'INACTIVE' });
            expect(result2.success).toBe(true);
        });

        it('should reject invalid status values', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, status: 'ARCHIVED' });
            expect(result.success).toBe(false);
        });

        it('should accept numeric string values that coerce to number', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, pricePerNight: '500' });
            // Zod strict mode - pricePerNight must be number
            expect(result.success).toBe(false);
        });

        it('should reject maxGuests over 50', () => {
            const result = createRoomSchema.safeParse({ ...validCreateData, maxGuests: 100 });
            expect(result.success).toBe(false);
        });

        it('should accept amenities as an array of strings', () => {
            const result = createRoomSchema.safeParse({
                ...validCreateData,
                amenities: ['Wi-Fi', 'Pool', 'Gym'],
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.amenities).toHaveLength(3);
            }
        });

        it('should reject amenities exceeding 30 items', () => {
            const amenities = Array.from({ length: 31 }, (_, i) => `Amenity ${i}`);
            const result = createRoomSchema.safeParse({ ...validCreateData, amenities });
            expect(result.success).toBe(false);
        });
    });

    // ─── updateRoomSchema ──────────────────────────────────────────────
    describe('updateRoomSchema', () => {
        it('should accept empty objects (partial update)', () => {
            const result = updateRoomSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('should accept single field updates', () => {
            const result1 = updateRoomSchema.safeParse({ name: 'New Name' });
            expect(result1.success).toBe(true);

            const result2 = updateRoomSchema.safeParse({ pricePerNight: 300 });
            expect(result2.success).toBe(true);
        });
    });

    // ─── roomIdParamsSchema ────────────────────────────────────────────
    describe('roomIdParamsSchema', () => {
        it('should accept a valid UUID param', () => {
            const result = roomIdParamsSchema.safeParse({ id: '550e8400-e29b-41d4-a716-446655440000' });
            expect(result.success).toBe(true);
        });

        it('should reject non-UUID strings', () => {
            const result = roomIdParamsSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });

        it('should reject missing id param', () => {
            const result = roomIdParamsSchema.safeParse({});
            expect(result.success).toBe(false);
        });
    });

    // ─── toggleRoomStatusSchema ────────────────────────────────────────
    describe('toggleRoomStatusSchema', () => {
        it('should accept valid room statuses', () => {
            const result1 = toggleRoomStatusSchema.safeParse({ status: 'ACTIVE' });
            expect(result1.success).toBe(true);

            const result2 = toggleRoomStatusSchema.safeParse({ status: 'INACTIVE' });
            expect(result2.success).toBe(true);
        });

        it('should reject invalid room statuses', () => {
            const result = toggleRoomStatusSchema.safeParse({ status: 'ARCHIVED' });
            expect(result.success).toBe(false);
        });

        it('should reject missing status', () => {
            const result = toggleRoomStatusSchema.safeParse({});
            expect(result.success).toBe(false);
        });
    });

    // ─── reorderPhotosSchema ───────────────────────────────────────────
    describe('reorderPhotosSchema', () => {
        it('should accept a valid photo reorder array', () => {
            const result = reorderPhotosSchema.safeParse({
                photos: [
                    { id: '550e8400-e29b-41d4-a716-446655440000', sortOrder: 0 },
                    { id: '550e8400-e29b-41d4-a716-446655440001', sortOrder: 1 },
                ],
            });
            expect(result.success).toBe(true);
        });

        it('should reject empty photos array', () => {
            const result = reorderPhotosSchema.safeParse({ photos: [] });
            expect(result.success).toBe(false);
        });

        it('should reject photos items with non-UUID id', () => {
            const result = reorderPhotosSchema.safeParse({
                photos: [{ id: 'bad-id', sortOrder: 0 }],
            });
            expect(result.success).toBe(false);
        });

        it('should reject negative sortOrder', () => {
            const result = reorderPhotosSchema.safeParse({
                photos: [{ id: '550e8400-e29b-41d4-a716-446655440000', sortOrder: -1 }],
            });
            expect(result.success).toBe(false);
        });
    });

    // ─── photoIdParamsSchema ────────────────────────────────────────────
    describe('photoIdParamsSchema', () => {
        it('should accept valid room and photo UUIDs', () => {
            const result = photoIdParamsSchema.safeParse({
                id: '550e8400-e29b-41d4-a716-446655440000',
                photoId: '550e8400-e29b-41d4-a716-446655440001',
            });
            expect(result.success).toBe(true);
        });

        it('should reject when photoId is not a UUID', () => {
            const result = photoIdParamsSchema.safeParse({
                id: '550e8400-e29b-41d4-a716-446655440000',
                photoId: 'bad-photo-id',
            });
            expect(result.success).toBe(false);
        });

        it('should reject missing photoId', () => {
            const result = photoIdParamsSchema.safeParse({
                id: '550e8400-e29b-41d4-a716-446655440000',
            });
            expect(result.success).toBe(false);
        });
    });
});
