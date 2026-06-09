import { z } from 'zod';

export const createInvoiceSchema = z.object({
    orderId: z.uuid(),
});

export const createPaymentSchema = z.object({
    invoiceId: z.uuid(),
    paymentMethod: z.enum(['CASH', 'CARD', 'MOBILE_BANKING', 'ONLINE']),
    amount: z.string().regex(/^\d+(\.\d{1,2})?$/),
});

export const updatePaymentSchema = z.object({
    paymentMethod: z.enum(['CASH', 'CARD', 'MOBILE_BANKING', 'ONLINE']).optional(),
    amount: z
        .string()
        .regex(/^\d+(\.\d{1,2})?$/)
        .optional(),
});

export const getInvoicesQuerySchema = z.object({
    status: z.enum(['UNPAID', 'PARTIALLY_PAID', 'PAID', 'VOID']).optional(),
    date: z.iso.date().optional(),
});

export const paymentIdParamsSchema = z.object({
    id: z.uuid(),
});

export const invoiceIdParamsSchema = z.object({
    id: z.uuid(),
});

export const orderIdParamsSchema = z.object({
    orderId: z.uuid(),
});

export type CreateInvoiceBody = z.infer<typeof createInvoiceSchema>;
export type CreatePaymentBody = z.infer<typeof createPaymentSchema>;
