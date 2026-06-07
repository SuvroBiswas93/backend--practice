import { env } from '@config/env.config';
import { prisma } from '@db';
import { reservationService } from '@modules/reservation/root/reservation.service';
import { AppError } from '@utils';
import SSLCommerzPayment from 'sslcommerz-lts';
import { v4 as uuidv4 } from 'uuid';

const store_id = env.SSLCOMMERZ_STORE_ID;
const store_passwd = env.SSLCOMMERZ_STORE_PASSWORD;
const is_live = env.SSLCOMMERZ_IS_LIVE;

class PaymentService {
    /**
     * Initializes a payment with SSLCommerz.
     * Finds the pending payment, constructs the payload, updates the transactionId,
     * and returns the Gateway URL to redirect the user.
     */
    async initPayment(paymentId: string): Promise<string> {
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                reservation: {
                    include: {
                        guest: true,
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

        if (!payment.reservation || !payment.reservation.guest) {
            throw new AppError(404, 'Reservation or guest not found for this payment');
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
            product_name: `Reservation ${reservation.bookingReference}`,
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

        // Save transaction id to DB as pending
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                transactionId: tran_id,
                method: 'SSLCOMMERZ',
            },
        });

        const apiResponse = await sslcz.init(data);

        if (apiResponse?.GatewayPageURL) {
            return apiResponse.GatewayPageURL;
        } else {
            throw new AppError(500, 'Failed to generate payment gateway url');
        }
    }

    /**
     * Validates the callback from SSLCommerz.
     * If valid, updates Payment and Reservation statuses to PAID.
     */
    async validatePayment(query: any): Promise<boolean> {
        const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);

        // Validation
        const validationResponse = await sslcz.validate(query);

        if (validationResponse.status === 'VALID' || validationResponse.status === 'VALIDATED') {
            const tran_id = validationResponse.tran_id;

            const payment = await prisma.payment.findUnique({
                where: { transactionId: tran_id },
            });

            if (!payment || !payment.reservationId) {
                return false;
            }

            // Update payment record
            await prisma.payment.update({
                where: { id: payment.id },
                data: {
                    paymentStatus: 'PAID',
                    gatewayResponse: validationResponse,
                },
            });

            // Update reservation payment status
            await prisma.reservation.update({
                where: { id: payment.reservationId },
                data: {
                    paymentStatus: 'PAID',
                },
            });

            // Confirm the reservation
            await reservationService.confirm(payment.reservationId, (await prisma.reservation.findUnique({ where: { id: payment.reservationId } }))?.hotelId as string, tran_id);

            return true;
        }

        return false;
    }
}

export const paymentService = new PaymentService();
