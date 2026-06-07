/**
 * @swagger
 * tags:
 *   - name: Room Types
 *     description: Room category management
 *   - name: Rooms
 *     description: Physical room management
 *   - name: Room Images
 *     description: Room image management
 */

/**
 * @swagger
 * /rooms/room-types:
 *   get:
 *     summary: List all room types for the authenticated hotel
 *     tags: [Room Types]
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
 *     summary: Create a new room type
 *     tags: [Room Types]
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
 *     summary: Get a room type by ID
 *     tags: [Room Types]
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
 *     summary: Update a room type
 *     tags: [Room Types]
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
 *     summary: Delete a room type
 *     tags: [Room Types]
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
 *
 * /rooms/room-types/{id}/amenities/{amenityId}:
 *   post:
 *     summary: Add an amenity to a room type
 *     tags: [Room Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       201:
 *         description: Amenity added successfully
 *       404:
 *         description: Room type or amenity not found
 *   delete:
 *     summary: Remove an amenity from a room type
 *     tags: [Room Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Amenity removed successfully
 *       404:
 *         description: Room type or amenity link not found
 *
 * /rooms/room-types/{id}/rooms:
 *   get:
 *     summary: List all rooms for a room type
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of rooms retrieved successfully
 *   post:
 *     summary: Create a room under a room type
 *     tags: [Rooms]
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
 *             required:
 *               - roomTypeId
 *               - number
 *               - floor
 *             properties:
 *               roomTypeId:
 *                 type: string
 *                 format: uuid
 *               number:
 *                 type: string
 *                 example: "101"
 *               floor:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Room created successfully
 *       400:
 *         description: Validation error or duplicate room number
 *
 * /rooms/room/{id}:
 *   get:
 *     summary: Get a room by ID
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Room details retrieved successfully
 *       404:
 *         description: Room not found
 *   put:
 *     summary: Update a room
 *     tags: [Rooms]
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
 *               number:
 *                 type: string
 *               floor:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Room updated successfully
 *       400:
 *         description: Validation error or duplicate room number
 *       404:
 *         description: Room not found
 *   delete:
 *     summary: Delete a room
 *     tags: [Rooms]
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
 *
 * /rooms/room/{id}/images:
 *   get:
 *     summary: Get all images for a room
 *     tags: [Room Images]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Images retrieved successfully
 *   post:
 *     summary: Upload an image for a room (multipart)
 *     tags: [Room Images]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (jpeg, png, webp, avif)
 *     responses:
 *       201:
 *         description: Image uploaded successfully
 *       400:
 *         description: Invalid file or validation error
 *
 * /rooms/room/{id}/images/{imageId}:
 *   delete:
 *     summary: Delete a room image
 *     tags: [Room Images]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Image deleted successfully
 *       404:
 *         description: Image not found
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
 *     RoomImage:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         url:
 *           type: string
 *           format: url
 *         roomId:
 *           type: string
 *           format: uuid
 */
