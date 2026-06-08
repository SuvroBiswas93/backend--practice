/** @swagger
 * tags:
 *   - name: Orders
 *     description: Order placement and tracking
 *
 * components:
 *   schemas:
 *     OrderType:
 *       type: string
 *       enum: [DINE_IN, TAKEAWAY, ROOM_SERVICE, DELIVERY]
 *       example: DINE_IN
 *
 *     OrderStatus:
 *       type: string
 *       enum: [DRAFT, PLACED, IN_KITCHEN, READY, SERVED, CANCELLED, CLOSED]
 *       example: PLACED
 *
 *     OrderItemStatus:
 *       type: string
 *       enum: [QUEUED, COOKING, READY, SERVED, VOIDED]
 *       example: QUEUED
 *
 *     OrderItemInput:
 *       type: object
 *       required: [menuItemId, quantity]
 *       properties:
 *         menuItemId:
 *           type: string
 *           format: uuid
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *
 *     CreateOrderInput:
 *       type: object
 *       required: [items]
 *       properties:
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *         roomId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: null
 *         orderType:
 *           $ref: '#/components/schemas/OrderType'
 *         items:
 *           type: array
 *           minItems: 1
 *           items:
 *             $ref: '#/components/schemas/OrderItemInput'
 *
 *     UpdateOrderStatusInput:
 *       type: object
 *       required: [status]
 *       properties:
 *         status:
 *           $ref: '#/components/schemas/OrderStatus'
 *
 *     UpdateOrderItemStatusInput:
 *       type: object
 *       required: [status]
 *       properties:
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
 *
 *     OrderItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         menuItemId:
 *           type: string
 *           format: uuid
 *         quantity:
 *           type: integer
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
 *
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         userId:
 *           type: string
 *           format: uuid
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         roomId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         orderType:
 *           $ref: '#/components/schemas/OrderType'
 *         status:
 *           $ref: '#/components/schemas/OrderStatus'
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     OrderSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Order'
 *
 *     OrderListSuccessResponse:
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
 *             $ref: '#/components/schemas/Order'
 *
 *     OrderItemSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/OrderItem'
 *
 *     OrderErrorResponse:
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
 * /restaurants/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create an order
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderInput'
 *           example:
 *             tableId: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *             orderType: DINE_IN
 *             items:
 *               - menuItemId: 3fa85f64-5717-4562-b3fc-2c963f66afb7
 *                 quantity: 2
 *     responses:
 *       '201':
 *         description: Order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderErrorResponse'
 *
 *   get:
 *     tags: [Orders]
 *     summary: Get all orders
 *     responses:
 *       '200':
 *         description: Orders fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderListSuccessResponse'
 *
 * /restaurants/orders/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Order UUID
 *
 *   get:
 *     tags: [Orders]
 *     summary: Get an order by ID
 *     responses:
 *       '200':
 *         description: Order fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderSuccessResponse'
 *       '404':
 *         description: Order not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderErrorResponse'
 *
 * /restaurants/orders/{id}/status:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Order UUID
 *
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderStatusInput'
 *     responses:
 *       '200':
 *         description: Order status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderErrorResponse'
 *
 * /restaurants/orders/items/{id}/status:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Order item UUID
 *
 *   patch:
 *     tags: [Orders]
 *     summary: Update order item status
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderItemStatusInput'
 *     responses:
 *       '200':
 *         description: Order item status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderItemSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OrderErrorResponse'
 */

export const orderSwagger = {};
