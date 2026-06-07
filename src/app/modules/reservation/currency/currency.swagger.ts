/**
 * @swagger
 * tags:
 *   name: Currencies
 *   description: Currency management APIs for reservations
 */

/**
 * @swagger
 * /reservations/currencies:
 *   get:
 *     summary: Get all currencies
 *     description: Returns a paginated list of currencies. Supports filtering by hotelId and search by currency type or code.
 *     tags: [Currencies]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by currency type or code
 *       - in: query
 *         name: hotelId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by hotel ID
 *     responses:
 *       200:
 *         description: List of currencies with pagination metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Currencies fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CurrencyDetail'
 *                 meta:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /reservations/currencies/{id}:
 *   get:
 *     summary: Get a currency by ID
 *     description: Returns a single currency.
 *     tags: [Currencies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Currency ID
 *     responses:
 *       200:
 *         description: Currency details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Currency fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/CurrencyDetail'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a currency
 *     description: Partially update currency fields.
 *     tags: [Currencies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Currency ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCurrencyBody'
 *     responses:
 *       200:
 *         description: Currency updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Currency updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/CurrencyDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a currency
 *     description: Permanently deletes a currency.
 *     tags: [Currencies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Currency ID
 *     responses:
 *       200:
 *         description: Currency deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Currency deleted successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /reservations/currencies:
 *   post:
 *     summary: Create a new currency
 *     description: Creates a new currency for a reservation.
 *     tags: [Currencies]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCurrencyBody'
 *     responses:
 *       201:
 *         description: Currency created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Currency created successfully
 *                 data:
 *                   $ref: '#/components/schemas/CurrencyDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateCurrencyBody:
 *       type: object
 *       required:
 *         - hotelId
 *         - currencyType
 *         - currency
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           description: ID of the hotel
 *         currencyType:
 *           type: string
 *           maxLength: 50
 *           description: Type of currency (e.g., "Payment", "Refund")
 *           example: Payment
 *         currency:
 *           type: string
 *           maxLength: 10
 *           description: Currency code (e.g., "USD", "EUR", "BDT")
 *           example: USD
 *
 *     UpdateCurrencyBody:
 *       type: object
 *       properties:
 *         currencyType:
 *           type: string
 *           maxLength: 50
 *         currency:
 *           type: string
 *           maxLength: 10
 *
 *     CurrencyDetail:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hotelId:
 *           type: string
 *           format: uuid
 *         currencyType:
 *           type: string
 *         currency:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     PaginationMeta:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         total:
 *           type: integer
 *           example: 42
 *         totalPage:
 *           type: integer
 *           example: 5
 *
 *   responses:
 *     NotFound:
 *       description: Resource not found
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: Currency not found
 *
 *     ValidationError:
 *       description: Validation failed
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: Validation failed
 *               errorSources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     field:
 *                       type: string
 *                     message:
 *                       type: string
 */

export {};
