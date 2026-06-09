/** @swagger
 * tags:
 *   name: Event Hall Facilities
 *   description: Event hall facility association management APIs
 *
 * components:
 *   schemas:
 *     EventHallFacility:
 *       type: object
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *         facilityId:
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
 *         facility:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             name:
 *               type: string
 *     EventHallFacilityCreateInput:
 *       type: object
 *       required:
 *         - hallId
 *         - facilityId
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         facilityId:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *     EventHallFacilitySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHallFacility'
 *     EventHallFacilityListSuccessResponse:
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
 *             $ref: '#/components/schemas/EventHallFacility'
 *     EventHallFacilityDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall facility deleted successfully
 *     EventHallFacilityErrorResponse:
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
 * /events/hall-facilities:
 *   post:
 *     summary: Create an event hall facility association
 *     tags: [Event Hall Facilities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallFacilityCreateInput'
 *     responses:
 *       201:
 *         description: Event hall facility created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallFacilitySuccessResponse'
 *       400:
 *         description: Invalid event hall facility data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallFacilityErrorResponse'
 *       409:
 *         description: Event hall facility association already exists
 *   get:
 *     summary: List event hall facilities
 *     tags: [Event Hall Facilities]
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
 *         name: facilityId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by facility id.
 *     responses:
 *       200:
 *         description: Event hall facilities fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallFacilityListSuccessResponse'
 */

/** @swagger
 * /events/hall-facilities/{hallId}/{facilityId}:
 *   get:
 *     summary: Get event hall facility by composite key
 *     tags: [Event Hall Facilities]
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
 *         name: facilityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Event hall facility fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallFacilitySuccessResponse'
 *       404:
 *         description: Event hall facility association not found
 *   delete:
 *     summary: Delete an event hall facility association
 *     tags: [Event Hall Facilities]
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
 *         name: facilityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Event hall facility deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallFacilityDeleteSuccessResponse'
 *       404:
 *         description: Event hall facility association not found
 */

export const eventHallFacilitySwagger = {};
