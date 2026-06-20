/** @swagger
 * tags:
 *   name: Restaurant Orders
 *   description: Restaurant order placement and tracking APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     OrderType:
 *       type: string
 *       enum:
 *         - DINE_IN
 *         - TAKEAWAY
 *         - ROOM_SERVICE
 *         - DELIVERY
 *     OrderStatus:
 *       type: string
 *       enum:
 *         - DRAFT
 *         - PLACED
 *         - IN_KITCHEN
 *         - READY
 *         - SERVED
 *         - CANCELLED
 *         - CLOSED
 *     OrderItemStatus:
 *       type: string
 *       enum:
 *         - QUEUED
 *         - COOKING
 *         - READY
 *         - SERVED
 *         - VOIDED
 *     OrderItemInput:
 *       type: object
 *       required:
 *         - menuItemId
 *         - quantity
 *       properties:
 *         menuItemId:
 *           type: string
 *           format: uuid
 *           example: 44444444-4444-4444-8444-444444444444
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *     CreateOrderInput:
 *       type: object
 *       required:
 *         - items
 *       properties:
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 11111111-1111-4111-8111-111111111111
 *         roomId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         orderType:
 *           $ref: '#/components/schemas/OrderType'
 *         items:
 *           type: array
 *           minItems: 1
 *           items:
 *             $ref: '#/components/schemas/OrderItemInput'
 *     UpdateOrderStatusInput:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           $ref: '#/components/schemas/OrderStatus'
 *     UpdateOrderItemStatusInput:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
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
 *           example: 2
 *         unitPrice:
 *           type: number
 *           format: float
 *           example: 8.5
 *         status:
 *           $ref: '#/components/schemas/OrderItemStatus'
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         orderNumber:
 *           type: string
 *           example: ORD-260609-AB12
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
 *         orderItems:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     OrderSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Order'
 *     OrderListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Order'
 *     OrderItemSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/OrderItem'
 *     OrderErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/orders:
 *   post:
 *     summary: Create an order
 *     tags: [Restaurant Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderInput'
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Invalid order data or menu item not found
 *   get:
 *     summary: List all orders
 *     tags: [Restaurant Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 */

/** @swagger
 * /restaurants/orders/{id}:
 *   get:
 *     summary: Get an order by id
 *     tags: [Restaurant Orders]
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
 *         description: Order fetched successfully
 *       404:
 *         description: Order not found
 */

/** @swagger
 * /restaurants/orders/{id}/status:
 *   patch:
 *     summary: Update order status
 *     tags: [Restaurant Orders]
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
 *             $ref: '#/components/schemas/UpdateOrderStatusInput'
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       400:
 *         description: Invalid status value or order not found
 */

/** @swagger
 * /restaurants/orders/items/{id}/status:
 *   patch:
 *     summary: Update order item status
 *     tags: [Restaurant Orders]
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
 *             $ref: '#/components/schemas/UpdateOrderItemStatusInput'
 *     responses:
 *       200:
 *         description: Order item status updated successfully
 *       400:
 *         description: Invalid status value or order item not found
 */

/** @swagger
 * /restaurants/orders/{id}:
 *   delete:
 *     summary: Delete an order
 *     tags: [Restaurant Orders]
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
 *         description: Order deleted successfully
 *       404:
 *         description: Order not found
 */

export const orderSwagger = {};
