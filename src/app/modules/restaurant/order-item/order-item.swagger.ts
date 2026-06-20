/** @swagger
 * tags:
 *   name: Restaurant Order Items
 *   description: Restaurant order item management APIs
 *
 * components:
 *   schemas:
 *     OrderItemStatus:
 *       type: string
 *       enum:
 *         - QUEUED
 *         - COOKING
 *         - READY
 *         - SERVED
 *         - VOIDED
 *     CreateOrderItemInput:
 *       type: object
 *       required:
 *         - orderId
 *         - menuItemId
 *         - quantity
 *       properties:
 *         orderId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         menuItemId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *     UpdateOrderItemInput:
 *       type: object
 *       properties:
 *         menuItemId:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           example: 3
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
 *     OrderItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         orderId:
 *           type: string
 *           format: uuid
 *         menuItemId:
 *           type: string
 *           format: uuid
 *         quantity:
 *           type: integer
 *         unitPrice:
 *           type: number
 *           format: float
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     OrderItemSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/OrderItem'
 *     OrderItemListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *     OrderItemDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *     OrderItemErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/orders/items:
 *   post:
 *     summary: Create an order item
 *     tags: [Restaurant Order Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderItemInput'
 *           example:
 *             orderId: 11111111-1111-4111-8111-111111111111
 *             menuItemId: 22222222-2222-4222-8222-222222222222
 *             quantity: 2
 *     responses:
 *       201:
 *         description: Order item created successfully
 *   get:
 *     summary: List order items
 *     tags: [Restaurant Order Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: orderId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Order items fetched successfully
 */

/** @swagger
 * /restaurants/orders/items/{id}:
 *   get:
 *     summary: Get an order item by ID
 *     tags: [Restaurant Order Items]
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
 *         description: Order item fetched successfully
 *       404:
 *         description: Order item not found
 *   patch:
 *     summary: Update an order item
 *     tags: [Restaurant Order Items]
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
 *             $ref: '#/components/schemas/UpdateOrderItemInput'
 *     responses:
 *       200:
 *         description: Order item updated successfully
 *       404:
 *         description: Order item not found
 *   delete:
 *     summary: Delete an order item
 *     tags: [Restaurant Order Items]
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
 *         description: Order item deleted successfully
 *       404:
 *         description: Order item not found
 */

export const orderItemSwagger = {};
