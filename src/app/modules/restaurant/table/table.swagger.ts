/** @swagger
 * tags:
 *   name: Restaurant Tables
 *   description: Dining table management APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     TableStatus:
 *       type: string
 *       enum:
 *         - AVAILABLE
 *         - RESERVED
 *         - OCCUPIED
 *         - CLEANING
 *     DiningTable:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         tableNumber:
 *           type: string
 *           example: T-01
 *         capacity:
 *           type: integer
 *           example: 4
 *         status:
 *           $ref: '#/components/schemas/TableStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateTableInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - tableNumber
 *         - capacity
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           description: Hotel UUID the table belongs to
 *         tableNumber:
 *           type: string
 *           minLength: 1
 *           example: T-01
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           example: 4
 *     UpdateTableInput:
 *       type: object
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           description: Hotel UUID the table belongs to
 *         tableNumber:
 *           type: string
 *           minLength: 1
 *           example: T-01
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           example: 4
 *         status:
 *           $ref: '#/components/schemas/TableStatus'
 *     TableSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/DiningTable'
 *     TableListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/DiningTable'
 *     TableDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *     TableErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/tables:
 *   post:
 *     summary: Create a dining table
 *     tags: [Restaurant Tables]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTableInput'
 *     responses:
 *       201:
 *         description: Dining table created successfully
 *       400:
 *         description: Invalid table data
 *   get:
 *     summary: List all dining tables
 *     tags: [Restaurant Tables]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tables fetched successfully
 */

/** @swagger
 * /restaurants/tables/{id}:
 *   patch:
 *     summary: Update a dining table
 *     tags: [Restaurant Tables]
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
 *             $ref: '#/components/schemas/UpdateTableInput'
 *     responses:
 *       200:
 *         description: Table updated successfully
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Table not found
 *   delete:
 *     summary: Delete a dining table
 *     tags: [Restaurant Tables]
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
 *         description: Table deleted successfully
 *       404:
 *         description: Table not found
 */

export const tableSwagger = {};
