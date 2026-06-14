/** @swagger
 * tags:
 *   name: Room Availabilities
 *   description: Room availability management APIs
 *
 * components:
 *   schemas:
 *     RoomAvailStatus:
 *       type: string
 *       enum:
 *         - AVAILABLE
 *         - BOOKED
 *         - BLOCKED
 *         - MAINTENANCE
 *     RoomAvailability:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         roomId:
 *           type: string
 *           format: uuid
 *         date:
 *           type: string
 *           format: date-time
 *         status:
 *           $ref: '#/components/schemas/RoomAvailStatus'
 *         priceOverride:
 *           type: number
 *           nullable: true
 *         reason:
 *           type: string
 *           nullable: true
 *         room:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             number:
 *               type: string
 *             floor:
 *               type: integer
 *             roomType:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 name:
 *                   type: string
 *                 slug:
 *                   type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     RoomAvailabilityCreateInput:
 *       type: object
 *       required:
 *         - roomId
 *         - date
 *         - status
 *       properties:
 *         roomId:
 *           type: string
 *           format: uuid
 *         date:
 *           type: string
 *           format: date-time
 *         status:
 *           $ref: '#/components/schemas/RoomAvailStatus'
 *         priceOverride:
 *           type: number
 *           nullable: true
 *         reason:
 *           type: string
 *           nullable: true
 *     RoomAvailabilityUpdateInput:
 *       type: object
 *       properties:
 *         roomId:
 *           type: string
 *           format: uuid
 *         date:
 *           type: string
 *           format: date-time
 *         status:
 *           $ref: '#/components/schemas/RoomAvailStatus'
 *         priceOverride:
 *           type: number
 *           nullable: true
 *         reason:
 *           type: string
 *           nullable: true
 *     RoomAvailabilitySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RoomAvailability'
 *     RoomAvailabilityListSuccessResponse:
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
 *             $ref: '#/components/schemas/RoomAvailability'
 *     RoomAvailabilityDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Room availability deleted successfully
 *     RoomAvailabilityErrorResponse:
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
 * /rooms/availabilities:
 *   post:
 *     summary: Create a room availability
 *     tags: [Room Availabilities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RoomAvailabilityCreateInput'
 *     responses:
 *       201:
 *         description: Room availability created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilitySuccessResponse'
 *       400:
 *         description: Invalid room availability data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilityErrorResponse'
 *   get:
 *     summary: List room availabilities
 *     tags: [Room Availabilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: roomId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by room id.
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/RoomAvailStatus'
 *         required: false
 *         description: Filter by availability status.
 *     responses:
 *       200:
 *         description: Room availabilities fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilityListSuccessResponse'
 */

/** @swagger
 * /rooms/availabilities/{id}:
 *   get:
 *     summary: Get room availability by id
 *     tags: [Room Availabilities]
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
 *         description: Room availability fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilitySuccessResponse'
 *       404:
 *         description: Room availability not found
 *   patch:
 *     summary: Update a room availability
 *     tags: [Room Availabilities]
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
 *             $ref: '#/components/schemas/RoomAvailabilityUpdateInput'
 *     responses:
 *       200:
 *         description: Room availability updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilitySuccessResponse'
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Room availability not found
 *   delete:
 *     summary: Delete a room availability
 *     tags: [Room Availabilities]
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
 *         description: Room availability deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomAvailabilityDeleteSuccessResponse'
 *       404:
 *         description: Room availability not found
 */

export const roomAvailabilitySwagger = {};
