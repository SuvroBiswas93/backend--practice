/** @swagger
 * tags:
 *   name: Event Hall Event Types
 *   description: Event hall event type association management APIs
 *
 * components:
 *   schemas:
 *     EventHallEventType:
 *       type: object
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *         typeId:
 *           type: string
 *           format: uuid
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
 *         type:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             name:
 *               type: string
 *     EventHallEventTypeCreateInput:
 *       type: object
 *       required:
 *         - hallId
 *         - typeId
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         typeId:
 *           type: string
 *           format: uuid
 *           example: 44444444-4444-4444-8444-444444444444
 *     EventHallEventTypeSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHallEventType'
 *     EventHallEventTypeListSuccessResponse:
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
 *             $ref: '#/components/schemas/EventHallEventType'
 *     EventHallEventTypeDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall event type deleted successfully
 *     EventHallEventTypeErrorResponse:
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
 * /events/hall-event-types:
 *   post:
 *     summary: Create an event hall event type association
 *     tags: [Event Hall Event Types]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallEventTypeCreateInput'
 *     responses:
 *       201:
 *         description: Event hall event type created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallEventTypeSuccessResponse'
 *       400:
 *         description: Invalid event hall event type data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallEventTypeErrorResponse'
 *       409:
 *         description: Event hall event type association already exists
 *   get:
 *     summary: List event hall event types
 *     tags: [Event Hall Event Types]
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
 *         name: typeId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by event type id.
 *     responses:
 *       200:
 *         description: Event hall event types fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallEventTypeListSuccessResponse'
 */

/** @swagger
 * /events/hall-event-types/{hallId}/{typeId}:
 *   get:
 *     summary: Get event hall event type by composite key
 *     tags: [Event Hall Event Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hallId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: typeId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Event hall event type fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallEventTypeSuccessResponse'
 *       404:
 *         description: Event hall event type association not found
 *   delete:
 *     summary: Delete an event hall event type association
 *     tags: [Event Hall Event Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hallId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: typeId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Event hall event type deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallEventTypeDeleteSuccessResponse'
 *       404:
 *         description: Event hall event type association not found
 */

export const eventHallEventTypeSwagger = {};
