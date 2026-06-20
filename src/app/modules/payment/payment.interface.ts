export interface InitPaymentResponse {
    url: string;
}

export interface PaymentIPNPayload {
    val_id: string;
    status: string;
    tran_id: string;
    amount: string;
    bank_tran_id: string;
    card_type: string;
    card_no: string;
    card_issuer: string;
    card_brand: string;
    currency: string;
    store_id: string;
    store_amount: string;
    error: string;
}

export interface VerifyPaymentResponse {
    transactionId: string;
    paymentStatus: string;
    gatewayStatus: string | null;
    amount: number;
    currency: string;
    method: string | null;
    reservationId: string | null;
}

export interface RefundPaymentInput {
    refundAmount: number;
    refundRemarks?: string;
}

export interface RefundPaymentResponse {
    status: string;
    refundRefId: string | null;
    errorReason: string | null;
}
