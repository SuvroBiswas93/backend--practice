/** @swagger
 * tags:
 *   name: Room Types
 *   description: Room type management APIs
 *
 * components:
 *   schemas:
 *     RoomType:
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
 *         slug:
 *           type: string
 *         sizeSqf:
 *           type: integer
 *           nullable: true
 *         pax:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         rooms:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Room'
 *         amenities:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomTypeAmenity'
 *         _count:
 *           type: object
 *           properties:
 *             rooms:
 *               type: integer
 *             amenities:
 *               type: integer
 *     RoomTypeListItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         sizeSqf:
 *           type: integer
 *           nullable: true
 *         pax:
 *           type: integer
 *         roomCount:
 *           type: integer
 *         amenityCount:
 *           type: integer
 *         thumbnailUrl:
 *           type: string
 *           nullable: true
 *     RoomTypeCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - name
 *         - pax
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *           example: Deluxe
 *         sizeSqf:
 *           type: integer
 *           nullable: true
 *           example: 450
 *         pax:
 *           type: integer
 *           minimum: 1
 *           example: 3
 *     RoomTypeUpdateInput:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *         sizeSqf:
 *           type: integer
 *           nullable: true
 *         pax:
 *           type: integer
 *           minimum: 1
 *     RoomTypeSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RoomType'
 *     RoomTypeListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomTypeListItem'
 *     RoomTypeDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *     RoomTypeErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /rooms:
 *   post:
 *     summary: Create a room type
 *     tags: [Room Types]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RoomTypeCreateInput'
 *     responses:
 *       201:
 *         description: Room type created successfully
 *       400:
 *         description: Invalid input or room type with this name already exists
 *   get:
 *     summary: List room types
 *     tags: [Room Types]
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
 *         description: Search room types by name
 *     responses:
 *       200:
 *         description: Room types fetched successfully
 */

/** @swagger
 * /rooms/{id}:
 *   get:
 *     summary: Get room type by id
 *     tags: [Room Types]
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
 *         description: Room type fetched successfully
 *       404:
 *         description: Room type not found
 *   patch:
 *     summary: Update a room type
 *     tags: [Room Types]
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
 *             $ref: '#/components/schemas/RoomTypeUpdateInput'
 *     responses:
 *       200:
 *         description: Room type updated successfully
 *       400:
 *         description: Invalid input or room type with this name already exists
 *       404:
 *         description: Room type not found
 *   delete:
 *     summary: Delete a room type
 *     tags: [Room Types]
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
 *         description: Room type deleted successfully
 *       409:
 *         description: Cannot delete room type with active reservations
 *       404:
 *         description: Room type not found
 */

export const roomTypeSwagger = {};
