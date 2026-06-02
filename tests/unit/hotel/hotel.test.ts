import { createHotelSchema, hotelListQuerySchema, updateHotelSchema } from '../../../src/app/modules/hotel/hotel.validation';

const relatedId = '22222222-2222-4222-8222-222222222222';

const validHotelPayload = {
    name: 'Grand Palace Hotel',
    description: 'A luxury 5-star hotel with event and room facilities.',
    addressId: relatedId,
    phone: '+8801700000000',
    email: 'info@grandpalace.test',
    locationLat: 23.7937,
    locationLng: 90.4066,
    logoUrl: 'https://cdn.example.com/logo.png',
    faviconUrl: 'https://cdn.example.com/favicon.ico',
    templateId: relatedId,
    socialLinksId: relatedId,
    domainId: relatedId,
    subscriptionId: relatedId,
    themeId: relatedId,
};

describe('hotel validation', () => {
    it('accepts the documented hotel create payload', () => {
        const result = createHotelSchema.safeParse(validHotelPayload);

        expect(result.success).toBe(true);
    });

    it('requires every field from the documented hotel schema', () => {
        const result = createHotelSchema.safeParse({
            name: 'Grand Palace Hotel',
        });

        expect(result.success).toBe(false);
    });

    it('rejects coordinates outside valid latitude and longitude ranges', () => {
        const result = createHotelSchema.safeParse({
            ...validHotelPayload,
            locationLat: 120,
            locationLng: 200,
        });

        expect(result.success).toBe(false);
    });

    it('rejects invalid FK-style IDs', () => {
        const result = createHotelSchema.safeParse({
            ...validHotelPayload,
            addressId: 'not-a-uuid',
        });

        expect(result.success).toBe(false);
    });

    it('rejects invalid email and URLs', () => {
        const result = createHotelSchema.safeParse({
            ...validHotelPayload,
            email: 'invalid-email',
            logoUrl: 'invalid-url',
        });

        expect(result.success).toBe(false);
    });

    it('allows partial updates for documented hotel fields', () => {
        const result = updateHotelSchema.safeParse({
            locationLat: 24.8949,
            locationLng: 91.8687,
            themeId: relatedId,
        });

        expect(result.success).toBe(true);
    });

    it('validates hotel list search and pagination defaults', () => {
        const result = hotelListQuerySchema.safeParse({
            search: 'palace',
        });

        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data.page).toBe(1);
            expect(result.data.limit).toBe(10);
        }
    });
});
