import { createHotelSchema, hotelListQuerySchema, updateHotelSchema } from '../../../src/app/modules/hotel/hotel.validation';

const relatedId = '22222222-2222-4222-8222-222222222222';

const validHotelPayload = {
    name: 'Grand Palace Hotel',
    description: 'A luxury 5-star hotel with event and room facilities.',
    address: {
        street: '123 Main Street',
        city: 'Dhaka',
        state: 'Dhaka Division',
        postalCode: '1212',
        country: 'Bangladesh',
    },
    phone: '+8801700000000',
    email: 'info@grandpalace.test',
    locationLat: 23.7937,
    locationLng: 90.4066,
    logoUrl: 'https://cdn.example.com/logo.png',
    faviconUrl: 'https://cdn.example.com/favicon.ico',
    socialLinks: {
        facebook: 'https://facebook.com/grandpalace',
        instagram: 'https://instagram.com/grandpalace',
    },
    domain: {
        domainName: 'grandpalace.com',
    },
    theme: {
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
        fontFamily: 'Inter',
    },
    templateId: relatedId,
    subscriptionId: relatedId,
};

describe('hotel validation', () => {
    it('accepts the documented hotel create payload', () => {
        const result = createHotelSchema.safeParse(validHotelPayload);

        expect(result.success).toBe(true);
    });

    it('accepts a hotel with only the required name field', () => {
        const result = createHotelSchema.safeParse({
            name: 'Grand Palace Hotel',
        });

        expect(result.success).toBe(true);
    });

    it('rejects coordinates outside valid latitude and longitude ranges', () => {
        const result = createHotelSchema.safeParse({
            ...validHotelPayload,
            locationLat: 120,
            locationLng: 200,
        });

        expect(result.success).toBe(false);
    });

    it('rejects invalid nested address (missing required fields)', () => {
        const result = createHotelSchema.safeParse({
            ...validHotelPayload,
            address: { street: '123 Main St' },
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
            theme: {
                primaryColor: '#FF0000',
                secondaryColor: '#00FF00',
                fontFamily: 'Roboto',
            },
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
