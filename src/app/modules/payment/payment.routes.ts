import express, { Router } from 'express';
import { paymentController } from './payment.controller.js';

const router: Router = express.Router();

router.post('/init/:paymentId', paymentController.createPayment);
router.post('/success', paymentController.paymentSuccess);
router.post('/fail', paymentController.paymentFail);
router.post('/cancel', paymentController.paymentCancel);
router.post('/ipn', paymentController.paymentIPN);

export default router;
