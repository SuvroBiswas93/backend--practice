/** @swagger
 * tags:
 *   name: Restaurant Billing
 *   description: Restaurant invoice and payment management APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     PaymentMethod:
 *       type: string
 *       enum:
 *         - CASH
 *         - CARD
 *         - MOBILE_BANKING
 *         - ONLINE
 *     InvoiceStatus:
 *       type: string
 *       enum:
 *         - UNPAID
 *         - PARTIALLY_PAID
 *         - PAID
 *         - VOID
 *     Invoice:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         orderId:
 *           type: string
 *           format: uuid
 *         invoiceNumber:
 *           type: string
 *           example: INV-260609-AB12
 *         subtotal:
 *           type: number
 *           format: float
 *           example: 25.0
 *         taxAmount:
 *           type: number
 *           format: float
 *           example: 0.0
 *         discountAmount:
 *           type: number
 *           format: float
 *           example: 0.0
 *         totalAmount:
 *           type: number
 *           format: float
 *           example: 25.0
 *         status:
 *           $ref: '#/components/schemas/InvoiceStatus'
 *         payments:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RestaurantPayment'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateInvoiceInput:
 *       type: object
 *       required:
 *         - orderId
 *       properties:
 *         orderId:
 *           type: string
 *           format: uuid
 *           example: 55555555-5555-4555-8555-555555555555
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
 *           example: "25.00"
 *         createdAt:
 *           type: string
 *           format: date-time
 *     CreatePaymentInput:
 *       type: object
 *       required:
 *         - invoiceId
 *         - paymentMethod
 *         - amount
 *       properties:
 *         invoiceId:
 *           type: string
 *           format: uuid
 *           example: 77777777-7777-4777-8777-777777777777
 *         paymentMethod:
 *           $ref: '#/components/schemas/PaymentMethod'
 *         amount:
 *           type: string
 *           example: "25.00"
 *     InvoiceSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Invoice'
 *     InvoiceListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Invoice'
 *     PaymentSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RestaurantPayment'
 *     BillingErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/billing/invoices:
 *   get:
 *     summary: Get all restaurant invoices
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/InvoiceStatus'
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         example: 2026-06-10
 *     responses:
 *       200:
 *         description: Invoices fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InvoiceListSuccessResponse'
 *       400:
 *         description: Invalid query filters
 *   post:
 *     summary: Create an invoice for an order
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateInvoiceInput'
 *     responses:
 *       201:
 *         description: Invoice created successfully
 *       400:
 *         description: Invalid input or order not found
 */

/** @swagger
 * /restaurants/billing/invoices/order/{orderId}:
 *   get:
 *     summary: Get all invoices for an order
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Invoices fetched successfully
 *       404:
 *         description: Order not found
 */

/** @swagger
 * /restaurants/billing/invoices/{id}:
 *   get:
 *     summary: Get an invoice by id
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Invoice fetched successfully
 *       404:
 *         description: Invoice not found
 */

/** @swagger
 * /restaurants/billing/payments:
 *   post:
 *     summary: Record a payment for an invoice
 *     description: Records a payment against an invoice and automatically updates invoice status to PARTIALLY_PAID or PAID based on total payments received.
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePaymentInput'
 *     responses:
 *       201:
 *         description: Payment recorded successfully
 *       400:
 *         description: Invalid payment data or invoice not found
 */

/** @swagger
 * /restaurants/billing/payments/{id}:
 *   patch:
 *     summary: Update a payment
 *     description: Corrects a payment record. Updates paymentMethod and/or amount, then recalculates the invoice status automatically.
 *     tags: [Restaurant Billing]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentMethod:
 *                 $ref: '#/components/schemas/PaymentMethod'
 *               amount:
 *                 type: string
 *                 example: "30.00"
 *     responses:
 *       200:
 *         description: Payment updated successfully
 *       404:
 *         description: Payment not found
 */

export const billingSwagger = {};
