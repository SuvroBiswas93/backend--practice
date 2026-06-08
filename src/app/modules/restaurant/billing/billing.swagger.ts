/** @swagger
 * tags:
 *   - name: Billing
 *     description: Invoice and payment management
 *
 * components:
 *   schemas:
 *     PaymentMethod:
 *       type: string
 *       enum: [CASH, CARD, MOBILE_BANKING, ONLINE]
 *       example: CASH
 *
 *     InvoiceStatus:
 *       type: string
 *       enum: [UNPAID, PARTIALLY_PAID, PAID, VOID]
 *       example: UNPAID
 *
 *     Invoice:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         orderId:
 *           type: string
 *           format: uuid
 *         totalAmount:
 *           type: number
 *           format: float
 *           example: 25.5
 *         status:
 *           $ref: '#/components/schemas/InvoiceStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateInvoiceInput:
 *       type: object
 *       required: [orderId]
 *       properties:
 *         orderId:
 *           type: string
 *           format: uuid
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *
 *     RestaurantPayment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         invoiceId:
 *           type: string
 *           format: uuid
 *         paymentMethod:
 *           $ref: '#/components/schemas/PaymentMethod'
 *         amount:
 *           type: string
 *           example: '25.50'
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreatePaymentInput:
 *       type: object
 *       required: [invoiceId, paymentMethod, amount]
 *       properties:
 *         invoiceId:
 *           type: string
 *           format: uuid
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *         paymentMethod:
 *           $ref: '#/components/schemas/PaymentMethod'
 *         amount:
 *           type: string
 *           pattern: '^\d+(\.\d{1,2})?$'
 *           example: '25.50'
 *
 *     InvoiceSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Invoice'
 *
 *     InvoiceListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Invoice'
 *
 *     PaymentSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RestaurantPayment'
 *
 *     BillingErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Something went wrong
 */

/** @swagger
 * /restaurants/billing/invoices:
 *   post:
 *     tags: [Billing]
 *     summary: Create an invoice for an order
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateInvoiceInput'
 *     responses:
 *       '201':
 *         description: Invoice created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvoiceSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BillingErrorResponse'
 *
 * /restaurants/billing/invoices/order/{orderId}:
 *   parameters:
 *     - name: orderId
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Order UUID
 *
 *   get:
 *     tags: [Billing]
 *     summary: Get all invoices for an order
 *     responses:
 *       '200':
 *         description: Invoices fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvoiceListSuccessResponse'
 *       '404':
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BillingErrorResponse'
 *
 * /restaurants/billing/invoices/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Invoice UUID
 *
 *   get:
 *     tags: [Billing]
 *     summary: Get an invoice by ID
 *     responses:
 *       '200':
 *         description: Invoice fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvoiceSuccessResponse'
 *       '404':
 *         description: Invoice not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BillingErrorResponse'
 *
 * /restaurants/billing/payments:
 *   post:
 *     tags: [Billing]
 *     summary: Record a payment for an invoice
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePaymentInput'
 *     responses:
 *       '201':
 *         description: Payment recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaymentSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BillingErrorResponse'
 */

export const billingSwagger = {};
