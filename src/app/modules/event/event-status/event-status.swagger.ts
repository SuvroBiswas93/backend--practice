/** @swagger
 * tags:
 *   name: Event Status
 *   description: Event status management APIs
 *
 * components:
 *   schemas:
 *     EventStatus:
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
 *     EventStatusCreateInput:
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
 *           example: DRAFT
 *     EventStatusUpdateInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *     EventStatusSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventStatus'
 *     EventStatusListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventStatus'
 *     EventStatusDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *     EventStatusErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /events/status:
 *   post:
 *     summary: Create an event status
 *     tags: [Event Status]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventStatusCreateInput'
 *     responses:
 *       201:
 *         description: Event status created successfully
 *       400:
 *         description: Invalid input or event status with this name already exists for this hotel
 *   get:
 *     summary: List event statuses
 *     tags: [Event Status]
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
 *         description: Search event statuses by name
 *     responses:
 *       200:
 *         description: Event statuses fetched successfully
 */

/** @swagger
 * /events/status/{id}:
 *   get:
 *     summary: Get event status by id
 *     tags: [Event Status]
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
 *         description: Event status fetched successfully
 *       404:
 *         description: Event status not found
 *   patch:
 *     summary: Update an event status
 *     tags: [Event Status]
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
 *             $ref: '#/components/schemas/EventStatusUpdateInput'
 *     responses:
 *       200:
 *         description: Event status updated successfully
 *       400:
 *         description: Event status with this name already exists
 *       404:
 *         description: Event status not found
 *   delete:
 *     summary: Delete an event status
 *     tags: [Event Status]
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
 *         description: Event status deleted successfully
 *       404:
 *         description: Event status not found
 */

export const eventStatusSwagger = {};
