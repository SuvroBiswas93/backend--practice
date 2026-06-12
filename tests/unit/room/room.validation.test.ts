import { createRoomTypeSchema, updateRoomTypeSchema, roomTypeIdSchema } from '../../../src/app/modules/room/root/room-type.validation';
import { amenityIdSchema } from '../../../src/app/modules/room/amenity/amenity.validation';
import { createRoomUnitSchema, updateRoomUnitSchema, roomUnitIdSchema } from '../../../src/app/modules/room/room-unit/room-unit.validation';
import { imageIdSchema } from '../../../src/app/modules/room/image/image.validation';

const uuid = () => '11111111-1111-4111-8111-111111111111';

describe('RoomValidation', () => {
    describe('createRoomTypeSchema', () => {
        it('accepts valid room type data', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'Deluxe', pax: 3, sizeSqf: 450 });
            expect(result.success).toBe(true);
        });

        it('accepts minimal data (no sizeSqf)', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'Standard', pax: 2 });
            expect(result.success).toBe(true);
        });

        it('rejects missing required fields', () => {
            const result = createRoomTypeSchema.safeParse({});
            expect(result.success).toBe(false);
            if (!result.success) {
                const paths = result.error.issues.map((i) => i.path[0]);
                expect(paths).toEqual(expect.arrayContaining(['name', 'pax']));
            }
        });

        it('rejects name shorter than 2 characters', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'A', pax: 2 });
            expect(result.success).toBe(false);
        });

        it('rejects pax less than 1', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'Suite', pax: 0 });
            expect(result.success).toBe(false);
        });

        it('rejects pax greater than 100', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'Suite', pax: 101 });
            expect(result.success).toBe(false);
        });

        it('rejects non-integer sizeSqf', () => {
            const result = createRoomTypeSchema.safeParse({ name: 'Suite', pax: 2, sizeSqf: 'abc' });
            expect(result.success).toBe(false);
        });
    });

    describe('updateRoomTypeSchema', () => {
        it('accepts empty object (partial update)', () => {
            const result = updateRoomTypeSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('accepts single field update', () => {
            const result = updateRoomTypeSchema.safeParse({ name: 'New Name' });
            expect(result.success).toBe(true);
        });

        it('rejects invalid field type', () => {
            const result = updateRoomTypeSchema.safeParse({ pax: 'ten' });
            expect(result.success).toBe(false);
        });
    });

    describe('roomTypeIdSchema', () => {
        it('accepts a valid UUID', () => {
            const result = roomTypeIdSchema.safeParse({ id: uuid() });
            expect(result.success).toBe(true);
        });

        it('rejects non-UUID strings', () => {
            const result = roomTypeIdSchema.safeParse({ id: 'not-a-uuid' });
            expect(result.success).toBe(false);
        });

        it('rejects missing id', () => {
            const result = roomTypeIdSchema.safeParse({});
            expect(result.success).toBe(false);
        });
    });

    describe('amenityIdSchema', () => {
        it('accepts valid room type and amenity UUIDs', () => {
            const result = amenityIdSchema.safeParse({ id: uuid(), roomTypeId: uuid(), amenityId: uuid() });
            expect(result.success).toBe(true);
        });

        it('rejects when amenityId is not a UUID', () => {
            const result = amenityIdSchema.safeParse({ id: uuid(), roomTypeId: uuid(), amenityId: 'bad-id' });
            expect(result.success).toBe(false);
        });
    });

    describe('createRoomUnitSchema', () => {
        it('accepts valid room data', () => {
            const result = createRoomUnitSchema.safeParse({ roomTypeId: uuid(), number: '101', floor: 1 });
            expect(result.success).toBe(true);
        });

        it('rejects missing required fields', () => {
            const result = createRoomUnitSchema.safeParse({});
            expect(result.success).toBe(false);
            if (!result.success) {
                const paths = result.error.issues.map((i) => i.path[0]);
                expect(paths).toEqual(expect.arrayContaining(['roomTypeId', 'number', 'floor']));
            }
        });

        it('rejects floor less than 0', () => {
            const result = createRoomUnitSchema.safeParse({ roomTypeId: uuid(), number: '101', floor: -1 });
            expect(result.success).toBe(false);
        });

        it('rejects empty room number', () => {
            const result = createRoomUnitSchema.safeParse({ roomTypeId: uuid(), number: '', floor: 1 });
            expect(result.success).toBe(false);
        });
    });

    describe('updateRoomUnitSchema', () => {
        it('accepts empty object', () => {
            const result = updateRoomUnitSchema.safeParse({});
            expect(result.success).toBe(true);
        });

        it('accepts partial update with only number', () => {
            const result = updateRoomUnitSchema.safeParse({ number: '102' });
            expect(result.success).toBe(true);
        });
    });

    describe('roomUnitIdSchema', () => {
        it('accepts a valid UUID', () => {
            const result = roomUnitIdSchema.safeParse({ id: uuid() });
            expect(result.success).toBe(true);
        });

        it('rejects invalid UUID', () => {
            const result = roomUnitIdSchema.safeParse({ id: 'bad' });
            expect(result.success).toBe(false);
        });
    });

    describe('imageIdSchema', () => {
        it('accepts valid room and image UUIDs', () => {
            const result = imageIdSchema.safeParse({ id: uuid(), imageId: uuid() });
            expect(result.success).toBe(true);
        });

        it('rejects when imageId is not a UUID', () => {
            const result = imageIdSchema.safeParse({ id: uuid(), imageId: 'bad' });
            expect(result.success).toBe(false);
        });

        it('rejects missing imageId', () => {
            const result = imageIdSchema.safeParse({ id: uuid() });
            expect(result.success).toBe(false);
        });
    });
});
