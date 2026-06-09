/** @swagger
 * tags:
 *   name: Event Hall Images
 *   description: Event hall image management APIs
 *
 * components:
 *   schemas:
 *     EventHallImage:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hallId:
 *           type: string
 *           format: uuid
 *         imageUrl:
 *           type: string
 *           format: uri
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     EventHallImageCreateInput:
 *       type: object
 *       required:
 *         - hallId
 *         - imageUrl
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         imageUrl:
 *           type: string
 *           format: uri
 *           example: https://example.com/halls/image.jpg
 *     EventHallImageUpdateInput:
 *       type: object
 *       properties:
 *         hallId:
 *           type: string
 *           format: uuid
 *         imageUrl:
 *           type: string
 *           format: uri
 *     EventHallImageSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHallImage'
 *     EventHallImageListSuccessResponse:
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
 *             $ref: '#/components/schemas/EventHallImage'
 *     EventHallImageDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall image deleted successfully
 *     EventHallImageErrorResponse:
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
 * /events/hall-images:
 *   post:
 *     summary: Create an event hall image
 *     tags: [Event Hall Images]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallImageCreateInput'
 *     responses:
 *       201:
 *         description: Event hall image created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageSuccessResponse'
 *       400:
 *         description: Invalid event hall image data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageErrorResponse'
 *   get:
 *     summary: List event hall images
 *     tags: [Event Hall Images]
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
 *     responses:
 *       200:
 *         description: Event hall images fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageListSuccessResponse'
 */

/** @swagger
 * /events/hall-images/{id}:
 *   get:
 *     summary: Get event hall image by id
 *     tags: [Event Hall Images]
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
 *         description: Event hall image fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageSuccessResponse'
 *       404:
 *         description: Event hall image not found
 *   patch:
 *     summary: Update an event hall image
 *     tags: [Event Hall Images]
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
 *             $ref: '#/components/schemas/EventHallImageUpdateInput'
 *     responses:
 *       200:
 *         description: Event hall image updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageSuccessResponse'
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Event hall image not found
 *   delete:
 *     summary: Delete an event hall image
 *     tags: [Event Hall Images]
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
 *         description: Event hall image deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallImageDeleteSuccessResponse'
 *       404:
 *         description: Event hall image not found
 */

export const eventHallImageSwagger = {};
