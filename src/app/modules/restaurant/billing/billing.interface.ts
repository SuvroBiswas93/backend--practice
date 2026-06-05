export interface CreateInvoiceInput {
    orderId: string;
}

export interface CreatePaymentInput {
    invoiceId: string;
    paymentMethod: 'CASH' | 'CARD' | 'MOBILE_BANKING' | 'ONLINE';
    amount: string;
}
