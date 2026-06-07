import type { Request, Response } from 'express';
import { paymentService } from './payment.service.js';
import { env } from '../../config/env.config.js';

class PaymentController {
    public createPayment = async (req: Request, res: Response): Promise<void> => {
        try {
            const { paymentId } = req.params;
            const gatewayUrl = await paymentService.initPayment(paymentId as string);

            res.status(200).json({
                success: true,
                url: gatewayUrl,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to initialize payment',
            });
        }
    };

    public paymentSuccess = async (req: Request, res: Response): Promise<void> => {
        try {
            const isValid = await paymentService.validatePayment(req.body);

            if (isValid) {
                // Redirect to frontend success page
                res.redirect(`${env.FRONTEND_URL}/payment/success`);
            } else {
                res.redirect(`${env.FRONTEND_URL}/payment/fail`);
            }
        } catch (error) {
            res.redirect(`${env.FRONTEND_URL}/payment/fail`);
        }
    };

    public paymentFail = async (req: Request, res: Response): Promise<void> => {
        res.redirect(`${env.FRONTEND_URL}/payment/fail`);
    };

    public paymentCancel = async (req: Request, res: Response): Promise<void> => {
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
}

export const paymentController = new PaymentController();
