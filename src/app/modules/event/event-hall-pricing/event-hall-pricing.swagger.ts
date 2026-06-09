/** @swagger
 * tags:
 *   name: Event Hall Pricings
 *   description: Event hall pricing management APIs
 *
 * components:
 *   schemas:
 *     PricingType:
 *       type: string
 *       enum:
 *         - FREE
 *         - HOURLY
 *         - HALF_DAY
 *         - DAILY
 *         - WEEKEND
 *         - CUSTOM
 *     EventHallPricing:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hallId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         priceType:
 *           $ref: '#/components/schemas/PricingType'
 *         amount:
 *           type: number
 *           format: decimal
 *         hall:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             name:
 *               type: string
 *             slug:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     EventHallPricingCreateInput:
 *       type: object
 *       required:
 *         - hallId
 *         - name
 *         - priceType
 *         - amount
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           example: Standard Pricing
 *         priceType:
 *           $ref: '#/components/schemas/PricingType'
 *         amount:
 *           type: number
 *           minimum: 0
 *           example: 500.00
 *     EventHallPricingUpdateInput:
 *       type: object
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         priceType:
 *           $ref: '#/components/schemas/PricingType'
 *         amount:
 *           type: number
 *           minimum: 0
 *     EventHallPricingSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHallPricing'
 *     EventHallPricingListSuccessResponse:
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
 *             $ref: '#/components/schemas/EventHallPricing'
 *     EventHallPricingDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall pricing deleted successfully
 *     EventHallPricingErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: object
 *           nullable: true
 */

/** @swagger
 * /events/hall-pricings:
 *   post:
 *     summary: Create an event hall pricing
 *     tags: [Event Hall Pricings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallPricingCreateInput'
 *     responses:
 *       201:
 *         description: Event hall pricing created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingSuccessResponse'
 *       400:
 *         description: Invalid event hall pricing data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingErrorResponse'
 *   get:
 *     summary: List event hall pricings
 *     tags: [Event Hall Pricings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hallId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by event hall id.
 *       - in: query
 *         name: priceType
 *         schema:
 *           $ref: '#/components/schemas/PricingType'
 *         required: false
 *         description: Filter by pricing type.
 *     responses:
 *       200:
 *         description: Event hall pricings fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingListSuccessResponse'
 */

/** @swagger
 * /events/hall-pricings/{id}:
 *   get:
 *     summary: Get event hall pricing by id
 *     tags: [Event Hall Pricings]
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
 *         description: Event hall pricing fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingSuccessResponse'
 *       404:
 *         description: Event hall pricing not found
 *   patch:
 *     summary: Update an event hall pricing
 *     tags: [Event Hall Pricings]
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
 *             $ref: '#/components/schemas/EventHallPricingUpdateInput'
 *     responses:
 *       200:
 *         description: Event hall pricing updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingSuccessResponse'
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Event hall pricing not found
 *   delete:
 *     summary: Delete an event hall pricing
 *     tags: [Event Hall Pricings]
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
 *         description: Event hall pricing deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallPricingDeleteSuccessResponse'
 *       404:
 *         description: Event hall pricing not found
 */

export const eventHallPricingSwagger = {};
