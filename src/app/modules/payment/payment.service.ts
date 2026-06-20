import { env } from '@config';
import { prisma } from '@db';
import { AppError } from '@utils';
import SSLCommerzPayment from 'sslcommerz-lts';
import { v4 as uuidv4 } from 'uuid';

const store_id = env.SSLCOMMERZ_STORE_ID;
const store_passwd = env.SSLCOMMERZ_STORE_PASSWORD;
const is_live = env.SSLCOMMERZ_IS_LIVE;

const SSLCOMMERZ_BASE = `https://${is_live ? 'securepay' : 'sandbox'}.sslcommerz.com`;

class PaymentService {
    async initPayment(paymentId: string, hotelId: string): Promise<string> {
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                reservation: {
                    include: {
                        guest: true,
                        reservationRooms: {
                            take: 1,
                            select: {
                                room: {
                                    select: {
                                        roomType: {
                                            select: { hotelId: true },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!payment) {
            throw new AppError(404, 'Payment record not found');
        }

        if (payment.paymentStatus !== 'PENDING') {
            throw new AppError(400, `Payment is already ${payment.paymentStatus}`);
        }

        if (!payment.reservation) {
            throw new AppError(400, 'Payment has no associated reservation');
        }

        // Multi-tenant: verify payment's reservation belongs to the caller's hotel
        const paymentHotelId = payment.reservation.reservationRooms?.[0]?.room?.roomType?.hotelId;
        if (!paymentHotelId || paymentHotelId !== hotelId) {
            throw new AppError(403, 'Payment does not belong to this hotel');
        }

        // Prevent redundant gateway session creation for already-initialized payments
        if (payment.transactionId) {
            throw new AppError(400, 'Payment has already been initialized');
        }

        const { reservation } = payment;
        const { guest } = reservation;

        const tran_id = `TRAN_${uuidv4().replace(/-/g, '').substring(0, 16)}`;

        const data = {
            total_amount: payment.amount.toNumber(),
            currency: payment.currency,
            tran_id: tran_id,
            success_url: `${env.API_URL}/api/v1/payments/success`,
            fail_url: `${env.API_URL}/api/v1/payments/fail`,
            cancel_url: `${env.API_URL}/api/v1/payments/cancel`,
            ipn_url: `${env.API_URL}/api/v1/payments/ipn`,
            shipping_method: 'NO',
            product_name: `Reservation ${reservation.id}`,
            product_category: 'Booking',
            product_profile: 'general',
            cus_name: `${guest.firstName} ${guest.lastName}`,
            cus_email: guest.email,
            cus_add1: 'Dhaka',
            cus_add2: 'Dhaka',
            cus_city: 'Dhaka',
            cus_state: 'Dhaka',
            cus_postcode: '1000',
            cus_country: guest.nationality || 'Bangladesh',
            cus_phone: guest.phone,
            cus_fax: '01700000000',
            ship_name: `${guest.firstName} ${guest.lastName}`,
            ship_add1: 'Dhaka',
            ship_add2: 'Dhaka',
            ship_city: 'Dhaka',
            ship_state: 'Dhaka',
            ship_postcode: 1000,
            ship_country: guest.nationality || 'Bangladesh',
        };

        const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);

        const apiResponse = await sslcz.init(data);

        if (!apiResponse?.GatewayPageURL) {
            throw new AppError(500, 'Failed to generate payment gateway url');
        }

        // Save transaction id to DB only after successful gateway init
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                transactionId: tran_id,
                method: 'SSLCOMMERZ',
            },
        });

        return apiResponse.GatewayPageURL;
    }

    /**
     * Validates the callback from SSLCommerz.
     * If valid, updates Payment and Reservation statuses to PAID.
     * Includes double-payment prevention — skips if already PAID.
     */
    async validatePayment(query: any): Promise<boolean> {
        // Basic input guard: ensure required identifiers are present
        if (!query || !query.val_id || !query.tran_id) {
            return false;
        }

        const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);

        const validationResponse = await sslcz.validate(query);

        if (validationResponse.status === 'VALID' || validationResponse.status === 'VALIDATED') {
            const tran_id = validationResponse.tran_id;

            const payment = await prisma.payment.findUnique({
                where: { transactionId: tran_id },
            });

            if (!payment) {
                return false;
            }

            // DOUBLE PAYMENT PREVENTION: skip if already processed
            if (payment.paymentStatus === 'PAID') {
                return true;
            }

            // Atomic transaction: update payment + confirm reservation together
            await prisma.$transaction(async (tx) => {
                await tx.payment.update({
                    where: { id: payment.id },
                    data: {
                        paymentStatus: 'PAID',
                        gatewayResponse: validationResponse,
                    },
                });

                if (payment.reservationId) {
                    await tx.reservation.update({
                        where: { id: payment.reservationId },
                        data: { status: 'CONFIRMED' },
                    });
                }
            });

            return true;
        }

        return false;
    }

    async verifyPayment(transactionId: string, hotelId: string) {
        const payment = await prisma.payment.findUnique({
            where: { transactionId },
            include: {
                reservation: {
                    select: {
                        reservationRooms: {
                            take: 1,
                            select: {
                                room: {
                                    select: {
                                        roomType: {
                                            select: { hotelId: true },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!payment) {
            throw new AppError(404, 'Payment not found for this transaction');
        }

        // Multi-tenant: verify payment belongs to the caller's hotel
        const paymentHotelId = payment.reservation?.reservationRooms?.[0]?.room?.roomType?.hotelId;
        if (!paymentHotelId || paymentHotelId !== hotelId) {
            throw new AppError(403, 'Payment does not belong to this hotel');
        }

        const gatewayResponse = payment.gatewayResponse as Record<string, unknown> | null;
        let gatewayStatus: string | null = null;

        // Re-validate with SSLCommerz using val_id from stored gateway response
        const valId = gatewayResponse?.val_id as string | undefined;
        if (valId) {
            try {
                const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);
                const validationResponse = await sslcz.validate({ val_id: valId });
                gatewayStatus = validationResponse?.status ?? null;
            } catch {
                // Gateway unreachable — still return local data
            }
        }

        return {
            transactionId: payment.transactionId!,
            paymentStatus: payment.paymentStatus,
            gatewayStatus,
            amount: Number(payment.amount),
            currency: payment.currency,
            method: payment.method,
            reservationId: payment.reservationId,
        };
    }

    async refundPayment(paymentId: string, refundAmount: number, hotelId: string, userId: string, refundRemarks?: string) {
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                reservation: {
                    select: {
                        reservationRooms: {
                            take: 1,
                            select: {
                                room: {
                                    select: {
                                        roomType: {
                                            select: { hotelId: true },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!payment) {
            throw new AppError(404, 'Payment record not found');
        }

        // Multi-tenant: verify payment belongs to the caller's hotel
        const paymentHotelId = payment.reservation?.reservationRooms?.[0]?.room?.roomType?.hotelId;
        if (!paymentHotelId || paymentHotelId !== hotelId) {
            throw new AppError(403, 'Payment does not belong to this hotel');
        }

        if (payment.paymentStatus !== 'PAID') {
            throw new AppError(400, `Cannot refund a payment with status "${payment.paymentStatus}"`);
        }

        if (!payment.transactionId) {
            throw new AppError(400, 'Payment has no transaction ID');
        }

        if (!refundAmount || refundAmount <= 0) {
            throw new AppError(400, 'Refund amount must be greater than zero');
        }

        if (refundAmount > Number(payment.amount)) {
            throw new AppError(400, 'Refund amount cannot exceed the original payment amount');
        }

        const gatewayResponse = payment.gatewayResponse as Record<string, unknown> | null;
        const bankTranId = gatewayResponse?.bank_tran_id as string | undefined;

        if (!bankTranId) {
            throw new AppError(400, 'No bank transaction ID found in gateway response for this payment');
        }

        // Call SSLCommerz refund API via GET (as per sslcommerz-lts pattern)
        const refundUrl = `${SSLCOMMERZ_BASE}/validator/api/merchantTransIDvalidationAPI.php` +
            `?refund_amount=${encodeURIComponent(refundAmount.toFixed(2))}` +
            `&refund_remarks=${encodeURIComponent(refundRemarks || 'Refund requested')}` +
            `&bank_tran_id=${encodeURIComponent(bankTranId)}` +
            `&store_id=${encodeURIComponent(store_id)}` +
            `&store_passwd=${encodeURIComponent(store_passwd)}` +
            `&v=1&format=json`;

        const response = await fetch(refundUrl);
        const result = (await response.json()) as Record<string, unknown>;

        if (result?.status === 'success') {
            // Atomic transaction: update payment + refund reservation + audit trail
            await prisma.$transaction(async (tx) => {
                await tx.payment.update({
                    where: { id: paymentId },
                    data: {
                        paymentStatus: 'REFUNDED',
                        gatewayResponse: {
                            ...(gatewayResponse as any || {}),
                            refund: {
                                refundRefId: result.refund_ref_id as string,
                                refundAmount,
                                refundRemarks: refundRemarks || null,
                                refundedByUserId: userId,
                                refundedAt: new Date().toISOString(),
                            },
                        },
                    },
                });

                if (payment.reservationId) {
                    await tx.reservation.update({
                        where: { id: payment.reservationId },
                        data: { status: 'REFUNDED' },
                    });
                }
            });

            return {
                status: 'success' as const,
                refundRefId: (result.refund_ref_id as string) || null,
                errorReason: null,
            };
        }

        return {
            status: 'fail' as const,
            refundRefId: null,
            errorReason: (result.errorReason as string) || 'Refund request failed',
        };
    }
}

export const paymentService = new PaymentService();
