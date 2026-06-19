import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const guestIdSchema = z.object({
    id: uuidSchema('Guest id'),
});

const guestBodySchema = z.object({
    firstName: z.string().trim().min(1, 'First name is required').max(100),
    lastName: z.string().trim().min(1, 'Last name is required').max(100),
    email: z.string().trim().email('Invalid email'),
    phone: z.string().trim().min(1, 'Phone is required'),
    nationality: z.string().trim().optional(),
    passportNumber: z.string().trim().optional(),
});

export const createGuestSchema = guestBodySchema;

export const updateGuestSchema = guestBodySchema.partial();

export const guestListQuerySchema = z.object({
    search: z.string().trim().optional(),
});

export type CreateGuestBody = z.infer<typeof createGuestSchema>;
export type UpdateGuestBody = z.infer<typeof updateGuestSchema>;
export type GuestListQueryParams = z.infer<typeof guestListQuerySchema>;
