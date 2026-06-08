/** @swagger
 * tags:
 *   - name: Tables
 *     description: Dining table management
 * 
 * components:
 *   schemas:
 *     TableStatus:
 *       type: string
 *       enum: [AVAILABLE, RESERVED, OCCUPIED, CLEANING]
 *       example: AVAILABLE
 * 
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
 * 
 *     CreateTableInput:
 *       type: object
 *       required: [tableNumber, capacity]
 *       properties:
 *         tableNumber:
 *           type: string
 *           minLength: 1
 *           example: T-01
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           example: 4
 * 
 *     UpdateTableInput:
 *       type: object
 *       properties:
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
 * 
 *     TableSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/DiningTable'
 * 
 *     TableListSuccessResponse:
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
 *             $ref: '#/components/schemas/DiningTable'
 * 
 *     TableErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Something went wrong
 * 
 * paths:
 *   /restaurants/tables:
 *     post:
 *       tags: [Tables]
 *       summary: Create a dining table
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateTableInput'
 *       responses:
 *         '201':
 *           description: Dining table created successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableSuccessResponse'
 *         '400':
 *           description: Validation error
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableErrorResponse'
 * 
 *     get:
 *       tags: [Tables]
 *       summary: Get all dining tables
 *       responses:
 *         '200':
 *           description: Tables fetched successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableListSuccessResponse'
 * 
 *   /restaurants/tables/{id}:
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Dining table UUID
 * 
 *     patch:
 *       tags: [Tables]
 *       summary: Update a dining table
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateTableInput'
 *       responses:
 *         '200':
 *           description: Table updated successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableSuccessResponse'
 *         '400':
 *           description: Validation error
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableErrorResponse'
 *         '404':
 *           description: Table not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableErrorResponse'
 * 
 *     delete:
 *       tags: [Tables]
 *       summary: Delete a dining table
 *       responses:
 *         '200':
 *           description: Table deleted successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableSuccessResponse'
 *         '404':
 *           description: Table not found
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/TableErrorResponse'
 */

export const tableSwagger = {};
