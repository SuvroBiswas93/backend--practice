/** @swagger
 * tags:
 *   name: Event Hall Availabilities
 *   description: Event hall availability management APIs
 *
 * components:
 *   schemas:
 *     AvailabilityStatus:
 *       type: string
 *       enum:
 *         - AVAILABLE
 *         - BLOCKED
 *         - MAINTENANCE
 *         - RESERVED
 *     EventHallAvailability:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hallId:
 *           type: string
 *           format: uuid
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         status:
 *           $ref: '#/components/schemas/AvailabilityStatus'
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
 *     EventHallAvailabilityCreateInput:
 *       type: object
 *       required:
 *         - hallId
 *         - startDate
 *         - endDate
 *         - status
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         startDate:
 *           type: string
 *           format: date-time
 *           example: 2026-06-10T09:00:00.000Z
 *         endDate:
 *           type: string
 *           format: date-time
 *           example: 2026-06-10T18:00:00.000Z
 *         status:
 *           $ref: '#/components/schemas/AvailabilityStatus'
 *     EventHallAvailabilityUpdateInput:
 *       type: object
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         status:
 *           $ref: '#/components/schemas/AvailabilityStatus'
 *     EventHallAvailabilitySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHallAvailability'
 *     EventHallAvailabilityListSuccessResponse:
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
 *             $ref: '#/components/schemas/EventHallAvailability'
 *     EventHallAvailabilityDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall availability deleted successfully
 *     EventHallAvailabilityErrorResponse:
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
 * /events/hall-availabilities:
 *   post:
 *     summary: Create an event hall availability
 *     tags: [Event Hall Availabilities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallAvailabilityCreateInput'
 *     responses:
 *       201:
 *         description: Event hall availability created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilitySuccessResponse'
 *       400:
 *         description: Invalid event hall availability data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilityErrorResponse'
 *   get:
 *     summary: List event hall availabilities
 *     tags: [Event Hall Availabilities]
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
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AvailabilityStatus'
 *         required: false
 *         description: Filter by availability status.
 *     responses:
 *       200:
 *         description: Event hall availabilities fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilityListSuccessResponse'
 */

/** @swagger
 * /events/hall-availabilities/{id}:
 *   get:
 *     summary: Get event hall availability by id
 *     tags: [Event Hall Availabilities]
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
 *         description: Event hall availability fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilitySuccessResponse'
 *       404:
 *         description: Event hall availability not found
 *   patch:
 *     summary: Update an event hall availability
 *     tags: [Event Hall Availabilities]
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
 *             $ref: '#/components/schemas/EventHallAvailabilityUpdateInput'
 *     responses:
 *       200:
 *         description: Event hall availability updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilitySuccessResponse'
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Event hall availability not found
 *   delete:
 *     summary: Delete an event hall availability
 *     tags: [Event Hall Availabilities]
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
 *         description: Event hall availability deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilityDeleteSuccessResponse'
 *       404:
 *         description: Event hall availability not found
 */

export const eventHallAvailabilitySwagger = {};
