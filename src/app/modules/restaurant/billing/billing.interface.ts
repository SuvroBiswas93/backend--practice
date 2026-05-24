export interface CreateInvoiceInput {
    orderId: string;
}

export interface CreatePaymentInput {
    invoiceId: string;
    paymentMethod: string;
    amount: number;
    providerReference?: string | null;
}
