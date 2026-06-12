/** @swagger
 * tags:
 *   name: Rooms
 *   description: Physical room management APIs
 *
 * components:
 *   schemas:
 *     Room:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         roomTypeId:
 *           type: string
 *           format: uuid
 *         number:
 *           type: string
 *         floor:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     RoomCreateInput:
 *       type: object
 *       required:
 *         - roomTypeId
 *         - number
 *         - floor
 *       properties:
 *         roomTypeId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         number:
 *           type: string
 *           example: "101"
 *         floor:
 *           type: integer
 *           example: 1
 *     RoomUpdateInput:
 *       type: object
 *       properties:
 *         number:
 *           type: string
 *         floor:
 *           type: integer
 *     RoomSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Room'
 *     RoomListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Room'
 *     RoomDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *     RoomErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /rooms/room-units:
 *   post:
 *     summary: Create a room
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RoomCreateInput'
 *     responses:
 *       201:
 *         description: Room created successfully
 *       400:
 *         description: Invalid input or duplicate room number
 *   get:
 *     summary: List rooms
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: roomTypeId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by room type ID
 *       - in: query
 *         name: floor
 *         schema:
 *           type: integer
 *         description: Filter by floor number
 *     responses:
 *       200:
 *         description: Rooms fetched successfully
 */

/** @swagger
 * /rooms/room-units/by-type/{id}:
 *   get:
 *     summary: List rooms by room type
 *     tags: [Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room type ID
 *     responses:
 *       200:
 *         description: Rooms fetched successfully
 */

/** @swagger
 * /rooms/room-units/{id}:
 *   get:
 *     summary: Get room by id
 *     tags: [Rooms]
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
 *         description: Room fetched successfully
 *       404:
 *         description: Room not found
 *   patch:
 *     summary: Update a room
 *     tags: [Rooms]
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
 *             $ref: '#/components/schemas/RoomUpdateInput'
 *     responses:
 *       200:
 *         description: Room updated successfully
 *       400:
 *         description: Invalid input or duplicate room number
 *       404:
 *         description: Room not found
 *   delete:
 *     summary: Delete a room
 *     tags: [Rooms]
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
 *         description: Room deleted successfully
 *       409:
 *         description: Cannot delete room with active reservations
 *       404:
 *         description: Room not found
 */

export const roomUnitSwagger = {};
