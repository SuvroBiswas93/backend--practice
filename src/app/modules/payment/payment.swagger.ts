/** @swagger
 * tags:
 *   name: Payments
 *   description: Payment processing APIs via SSLCommerz
 *
 * components:
 *   schemas:
 *     ApiSuccess:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         status:
 *           type: string
 *           example: success
 *         message:
 *           type: string
 *     ApiError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *     InitPaymentData:
 *       type: object
 *       properties:
 *         url:
 *           type: string
 *           example: https://sandbox.sslcommerz.com/gwprocess/v4/gw.php?sessionkey=...
 *     InitPaymentResponse:
 *       allOf:
 *         - $ref: '#/components/schemas/ApiSuccess'
 *         - type: object
 *           properties:
 *             data:
 *               $ref: '#/components/schemas/InitPaymentData'
 *     VerifyPaymentData:
 *       type: object
 *       properties:
 *         transactionId:
 *           type: string
 *         paymentStatus:
 *           type: string
 *           enum: [PENDING, PAID, PARTIALLY_PAID, REFUNDED, FAILED]
 *         amount:
 *           type: number
 *         currency:
 *           type: string
 *         method:
 *           type: string
 *           nullable: true
 *         gatewayStatus:
 *           type: string
 *           nullable: true
 *           description: Status from SSLCommerz gateway re-validation (e.g. VALID, FAILED)
 *         reservationId:
 *           type: string
 *           nullable: true
 *     VerifyPaymentResponse:
 *       allOf:
 *         - $ref: '#/components/schemas/ApiSuccess'
 *         - type: object
 *           properties:
 *             data:
 *               $ref: '#/components/schemas/VerifyPaymentData'
 *     RefundPaymentData:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [success, fail]
 *         refundRefId:
 *           type: string
 *           nullable: true
 *         errorReason:
 *           type: string
 *           nullable: true
 *     RefundPaymentResponse:
 *       allOf:
 *         - $ref: '#/components/schemas/ApiSuccess'
 *         - type: object
 *           properties:
 *             data:
 *               $ref: '#/components/schemas/RefundPaymentData'
 *     IPNResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *
 * /payments/init/{paymentId}:
 *   post:
 *     summary: Initialize a payment with SSLCommerz
 *     tags: [Payments]
 *     parameters:
 *       - name: paymentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Payment record ID
 *     responses:
 *       200:
 *         description: Payment initialized successfully, returns gateway URL
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InitPaymentResponse'
 *       400:
 *         description: Payment already processed
 *       404:
 *         description: Payment record not found
 *
 * /payments/success:
 *   post:
 *     summary: SSLCommerz success callback
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               val_id:
 *                 type: string
 *               tran_id:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects to frontend success/fail page
 *
 * /payments/fail:
 *   post:
 *     summary: SSLCommerz fail callback
 *     tags: [Payments]
 *     responses:
 *       302:
 *         description: Redirects to frontend fail page
 *
 * /payments/cancel:
 *   post:
 *     summary: SSLCommerz cancel callback
 *     tags: [Payments]
 *     responses:
 *       302:
 *         description: Redirects to frontend cancel page
 *
 * /payments/ipn:
 *   post:
 *     summary: SSLCommerz Instant Payment Notification
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               val_id:
 *                 type: string
 *               tran_id:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: IPN received successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/IPNResponse'
 *       400:
 *         description: Invalid IPN data
 *
 * /payments/verify/{transactionId}:
 *   get:
 *     summary: Verify a payment by transaction ID
 *     tags: [Payments]
 *     parameters:
 *       - name: transactionId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Transaction ID from SSLCommerz
 *     responses:
 *       200:
 *         description: Payment verification result
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VerifyPaymentResponse'
 *       404:
 *         description: Payment not found
 *
 * /payments/refund/{paymentId}:
 *   post:
 *     summary: Process a refund through SSLCommerz
 *     tags: [Payments]
 *     parameters:
 *       - name: paymentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Payment record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refundAmount
 *             properties:
 *               refundAmount:
 *                 type: number
 *                 description: Amount to refund (must not exceed original payment)
 *               refundRemarks:
 *                 type: string
 *                 description: Reason for refund
 *     responses:
 *       200:
 *         description: Refund processed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefundPaymentResponse'
 *       400:
 *         description: Invalid refund amount or payment not in PAID status
 *       404:
 *         description: Payment record not found
 */

export const paymentSwagger = {};
