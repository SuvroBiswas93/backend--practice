import { z } from 'zod';
import { PricingType } from './event-hall-pricing.interface';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const eventHallPricingIdSchema = z.object({
    id: uuidSchema('Event hall pricing id'),
});

const eventHallPricingBodySchema = z.object({
    hallId: uuidSchema('Event hall id'),
    name: z.string().trim().min(1, 'Name is required').max(100),
    priceType: z.enum(PricingType),
    amount: z.coerce.number().nonnegative('Amount cannot be negative'),
});

export const createEventHallPricingSchema = eventHallPricingBodySchema;

export const updateEventHallPricingSchema = eventHallPricingBodySchema.partial();

export const eventHallPricingListQuerySchema = z.object({
    hallId: uuidSchema('Event hall id').optional(),
    priceType: z.enum(PricingType).optional(),
});

export type CreateEventHallPricingBody = z.infer<typeof createEventHallPricingSchema>;
export type UpdateEventHallPricingBody = z.infer<typeof updateEventHallPricingSchema>;
export type EventHallPricingListQueryParams = z.infer<typeof eventHallPricingListQuerySchema>;
