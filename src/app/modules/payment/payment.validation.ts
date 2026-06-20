import { z } from 'zod';

const uuidSchema = (name: string) => z.string().trim().uuid(`${name} must be a valid UUID`);

export const paymentIdSchema = z.object({
    paymentId: uuidSchema('Payment id'),
});

export const transactionIdSchema = z.object({
    transactionId: z.string().trim().min(1, 'Transaction id is required'),
});

export const refundPaymentSchema = z.object({
    refundAmount: z.number().positive('Refund amount must be greater than zero'),
    refundRemarks: z.string().trim().optional(),
});

export type RefundPaymentBody = z.infer<typeof refundPaymentSchema>;
