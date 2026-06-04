import { z } from 'zod';

export const createInvoiceSchema = z.object({
    orderId: z.string().uuid(),
});

export const createPaymentSchema = z.object({
    invoiceId: z.string().uuid(),
    paymentMethod: z.enum(['CASH', 'CARD', 'MOBILE_BANKING', 'ONLINE']),
    amount: z.number().positive(),
    providerReference: z.string().nullable().optional(),
});

export const invoiceIdParamsSchema = z.object({
    id: z.string().uuid(),
});

export const orderIdParamsSchema = z.object({
    orderId: z.string().uuid(),
});

export type CreateInvoiceBody = z.infer<typeof createInvoiceSchema>;
export type CreatePaymentBody = z.infer<typeof createPaymentSchema>;
