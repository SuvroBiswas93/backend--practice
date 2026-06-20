import express, { Router } from 'express';
import { enforceHotelScope, requirePermission } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import { paymentController } from './payment.controller.js';
import { paymentIdSchema, refundPaymentSchema, transactionIdSchema } from './payment.validation.js';

const router: Router = express.Router();

// Public webhook routes — bypass auth (called by SSLCommerz, not staff)
router.post('/success', paymentController.paymentSuccess);
router.post('/fail', paymentController.paymentFail);
router.post('/cancel', paymentController.paymentCancel);
router.post('/ipn', paymentController.paymentIPN);

// Hotel scope enforcement for all authenticated payment routes
router.use(enforceHotelScope);

// Protected routes — require authentication + hotel scope + specific permission
router.post('/init/:paymentId', requirePermission('payment:init'), validateRequest({ params: paymentIdSchema }), paymentController.createPayment);
router.get('/verify/:transactionId', requirePermission('payment:read'), validateRequest({ params: transactionIdSchema }), paymentController.verifyPayment);
router.post('/refund/:paymentId', requirePermission('payment:refund'), validateRequest({ params: paymentIdSchema, body: refundPaymentSchema }), paymentController.refundPayment);

export default router;
