/**
 * @swagger
 * tags:
 *   - name: Room Types
 *     description: Room category management
 */

/**
 * @swagger
 * /rooms/room-types:
 *   get:
 *     tags: [Room Types]
 *     security: [{ bearerAuth: [] }]
 *     summary: List all room types for the authenticated hotel
 *     responses:
 *       200:
 *         description: List of room types successfully retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RoomTypeListItem'
 *   post:
 *     tags: [Room Types]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create a new room type
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - pax
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Deluxe"
 *               sizeSqf:
 *                 type: integer
 *                 example: 450
 *               pax:
 *                 type: integer
 *                 example: 3
 *     responses:
 *       201:
 *         description: Room type created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomType'
 *       400:
 *         description: Validation error
 *
 * /rooms/room-types/{id}:
 *   get:
 *     tags: [Room Types]
 *     security: [{ bearerAuth: [] }]
 *     summary: Get a room type by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Room type details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomType'
 *       404:
 *         description: Room type not found
 *   put:
 *     tags: [Room Types]
 *     security: [{ bearerAuth: [] }]
 *     summary: Update a room type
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
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               sizeSqf:
 *                 type: integer
 *               pax:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Room type updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Room type not found
 *   delete:
 *     tags: [Room Types]
 *     security: [{ bearerAuth: [] }]
 *     summary: Delete a room type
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

/**
 * @swagger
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
 *     RoomTypeAmenity:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         roomTypeId:
 *           type: string
 *           format: uuid
 *         amenityId:
 *           type: string
 *           format: uuid
 *         amenity:
 *           $ref: '#/components/schemas/AmenityBrief'
 *     AmenityBrief:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         icon:
 *           type: string
 *           nullable: true
 *         category:
 *           type: string
 */
