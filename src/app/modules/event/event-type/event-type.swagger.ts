/** @swagger
 * tags:
 *   name: Event Types
 *   description: Event type management APIs
 *
 * components:
 *   schemas:
 *     EventType:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hotelId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *     EventTypeCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - name
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *           example: WEDDING
 *     EventTypeUpdateInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *     EventTypeSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventType'
 *     EventTypeListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventType'
 *     EventTypeDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *     EventTypeErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /events/types:
 *   post:
 *     summary: Create an event type
 *     tags: [Event Types]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventTypeCreateInput'
 *     responses:
 *       201:
 *         description: Event type created successfully
 *       400:
 *         description: Invalid input or event type with this name already exists for this hotel
 *   get:
 *     summary: List event types
 *     tags: [Event Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by hotel ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search event types by name
 *     responses:
 *       200:
 *         description: Event types fetched successfully
 */

/** @swagger
 * /events/types/{id}:
 *   get:
 *     summary: Get event type by id
 *     tags: [Event Types]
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
 *         description: Event type fetched successfully
 *       404:
 *         description: Event type not found
 *   patch:
 *     summary: Update an event type
 *     tags: [Event Types]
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
 *             $ref: '#/components/schemas/EventTypeUpdateInput'
 *     responses:
 *       200:
 *         description: Event type updated successfully
 *       400:
 *         description: Event type with this name already exists
 *       404:
 *         description: Event type not found
 *   delete:
 *     summary: Delete an event type
 *     tags: [Event Types]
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
 *         description: Event type deleted successfully
 *       404:
 *         description: Event type not found
 */

export const eventTypeSwagger = {};
