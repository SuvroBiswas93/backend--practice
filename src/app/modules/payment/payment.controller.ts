import { AppError, asyncHandler, successResponse } from '@utils';
import { env } from '@config';
import type { Request, Response } from 'express';
import { paymentService } from './payment.service.js';

class PaymentController {
    public createPayment = asyncHandler(async (req: Request, res: Response) => {
        const paymentId = req.params.paymentId as string;
        const hotelId = req.contextHotelId;
        if (!hotelId) throw new AppError(400, 'Hotel ID is required');

        const gatewayUrl = await paymentService.initPayment(paymentId, hotelId);
        return successResponse(res, {
            message: 'Payment initialized successfully',
            data: { url: gatewayUrl },
        });
    });

    public paymentSuccess = async (req: Request, res: Response): Promise<void> => {
        try {
            const isValid = await paymentService.validatePayment(req.body);

            if (isValid) {
                res.redirect(`${env.FRONTEND_URL}/payment/success`);
            } else {
                res.redirect(`${env.FRONTEND_URL}/payment/fail`);
            }
        } catch (error) {
            res.redirect(`${env.FRONTEND_URL}/payment/fail`);
        }
    };

    public paymentFail = async (_req: Request, res: Response): Promise<void> => {
        res.redirect(`${env.FRONTEND_URL}/payment/fail`);
    };

    public paymentCancel = async (_req: Request, res: Response): Promise<void> => {
        res.redirect(`${env.FRONTEND_URL}/payment/cancel`);
    };

    public paymentIPN = async (req: Request, res: Response): Promise<void> => {
        try {
            const isValid = await paymentService.validatePayment(req.body);
            if (isValid) {
                res.status(200).json({ message: 'IPN received successfully' });
            } else {
                res.status(400).json({ message: 'Invalid IPN data' });
            }
        } catch (error) {
            res.status(500).json({ message: 'Failed to process IPN' });
        }
    };

    public verifyPayment = asyncHandler(async (req: Request, res: Response) => {
        const transactionId = req.params.transactionId as string;
        const hotelId = req.contextHotelId;
        if (!hotelId) throw new AppError(400, 'Hotel ID is required');

        const result = await paymentService.verifyPayment(transactionId, hotelId);
        return successResponse(res, {
            message: 'Payment verified successfully',
            data: result,
        });
    });

    public refundPayment = asyncHandler(async (req: Request, res: Response) => {
        const paymentId = req.params.paymentId as string;
        const userId = req.user?.id;
        const hotelId = req.contextHotelId;
        if (!hotelId) throw new AppError(400, 'Hotel ID is required');
        if (!userId) throw new AppError(401, 'Authentication required');

        const { refundAmount, refundRemarks } = req.body as { refundAmount: number; refundRemarks?: string };
        const result = await paymentService.refundPayment(paymentId, refundAmount, hotelId, userId, refundRemarks);
        return successResponse(res, {
            message: 'Refund processed successfully',
            data: result,
        });
    });
}

export const paymentController = new PaymentController();
