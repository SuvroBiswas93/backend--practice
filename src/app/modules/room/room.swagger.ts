/**
 * @swagger
 * tags:
 *   - name: Rooms
 *     description: Room management endpoints
 *   - name: Room Photos
 *     description: Room photo management
 */

/**
 * @swagger
 * /rooms:
 *   get:
 *     summary: List all rooms for the authenticated hotel
 *     tags: [Rooms]
 *     responses:
 *       200:
 *         description: List of rooms successfully retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RoomListItem'
 *   post:
 *     summary: Create a new room
 *     tags: [Rooms]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - pricePerNight
 *               - maxGuests
 *               - maxAdults
 *               - maxChildren
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Presidential Suite"
 *               description:
 *                 type: string
 *                 example: "A spacious suite with ocean view."
 *               shortDescription:
 *                 type: string
 *                 example: "Spacious ocean-view suite"
 *               pricePerNight:
 *                 type: number
 *                 example: 500
 *               cleaningFee:
 *                 type: number
 *                 example: 50
 *               serviceFee:
 *                 type: number
 *                 example: 25
 *               maxGuests:
 *                 type: integer
 *                 example: 4
 *               maxAdults:
 *                 type: integer
 *                 example: 3
 *               maxChildren:
 *                 type: integer
 *                 example: 2
 *               sizeSqm:
 *                 type: integer
 *                 example: 85
 *               bedType:
 *                 type: string
 *                 enum: [SINGLE, DOUBLE, QUEEN, KING, TWIN, FAMILY, SUITE]
 *                 example: "KING"
 *               bedCount:
 *                 type: integer
 *                 example: 2
 *               amenities:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Wi-Fi", "Mini Bar", "Ocean View"]
 *               minStay:
 *                 type: integer
 *                 example: 1
 *               maxStay:
 *                 type: integer
 *                 example: 30
 *               checkInTime:
 *                 type: string
 *                 example: "15:00"
 *               checkOutTime:
 *                 type: string
 *                 example: "11:00"
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *                 example: "ACTIVE"
 *     responses:
 *       201:
 *         description: Room created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       400:
 *         description: Validation error
 */

/**
 * @swagger
 * /rooms/{id}:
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
 *         description: The room UUID
 *     responses:
 *       200:
 *         description: Room details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       404:
 *         description: Room not found
 *   put:
 *     summary: Update a room (full or partial)
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The room UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               pricePerNight:
 *                 type: number
 *               description:
 *                 type: string
 *               shortDescription:
 *                 type: string
 *               cleaningFee:
 *                 type: number
 *               serviceFee:
 *                 type: number
 *               maxGuests:
 *                 type: integer
 *               maxAdults:
 *                 type: integer
 *               maxChildren:
 *                 type: integer
 *               sizeSqm:
 *                 type: integer
 *               bedType:
 *                 type: string
 *                 enum: [SINGLE, DOUBLE, QUEEN, KING, TWIN, FAMILY, SUITE]
 *               bedCount:
 *                 type: integer
 *               amenities:
 *                 type: array
 *                 items:
 *                   type: string
 *               minStay:
 *                 type: integer
 *               maxStay:
 *                 type: integer
 *               checkInTime:
 *                 type: string
 *               checkOutTime:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *               isActive:
 *                 type: boolean
 *               sortOrder:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Room updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       400:
 *         description: Validation error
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
 *         description: The room UUID
 *     responses:
 *       200:
 *         description: Room deleted successfully
 *       409:
 *         description: Cannot delete room with active bookings
 *       404:
 *         description: Room not found
 *   patch:
 *     summary: Update room status (ACTIVE/INACTIVE)
 *     tags: [Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The room UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, INACTIVE]
 *                 example: "ACTIVE"
 *     responses:
 *       200:
 *         description: Room status updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Room not found
 */

/**
 * @swagger
 * /rooms/{id}/photos:
 *   get:
 *     summary: Get all photos for a room
 *     tags: [Room Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Photos retrieved successfully
 *
 * /rooms/{id}/photos/upload:
 *   post:
 *     summary: Upload a photo for a room (multipart)
 *     tags: [Room Photos]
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
 *               - photo
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *                 description: Image file (jpeg, png, webp, avif)
 *               caption:
 *                 type: string
 *                 description: Optional caption for the photo
 *     responses:
 *       201:
 *         description: Photo uploaded successfully
 *       400:
 *         description: Invalid file or validation error
 *
 * /rooms/{id}/photos/reorder:
 *   put:
 *     summary: Reorder room photos
 *     tags: [Room Photos]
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
 *               - photos
 *             properties:
 *               photos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - id
 *                     - sortOrder
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     sortOrder:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Photos reordered successfully
 *
 * /rooms/{id}/photos/{photoId}:
 *   delete:
 *     summary: Delete a room photo
 *     tags: [Room Photos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Photo deleted successfully
 *       404:
 *         description: Photo not found
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Room:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hotelId:
 *           type: string
 *           format: uuid
 *         slug:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         shortDescription:
 *           type: string
 *           nullable: true
 *         pricePerNight:
 *           type: number
 *         cleaningFee:
 *           type: number
 *           nullable: true
 *         serviceFee:
 *           type: number
 *           nullable: true
 *         maxGuests:
 *           type: integer
 *         maxAdults:
 *           type: integer
 *         maxChildren:
 *           type: integer
 *         minStay:
 *           type: integer
 *         maxStay:
 *           type: integer
 *         sizeSqm:
 *           type: integer
 *           nullable: true
 *         checkInTime:
 *           type: string
 *           nullable: true
 *         checkOutTime:
 *           type: string
 *           nullable: true
 *         bedType:
 *           type: string
 *           enum: [SINGLE, DOUBLE, QUEEN, KING, TWIN, FAMILY, SUITE]
 *         bedCount:
 *           type: integer
 *         amenities:
 *           type: array
 *           items:
 *             type: string
 *         photos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomPhoto'
 *         isActive:
 *           type: boolean
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *         sortOrder:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     RoomPhoto:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         roomId:
 *           type: string
 *           format: uuid
 *         url:
 *           type: string
 *           format: url
 *         storagePath:
 *           type: string
 *           nullable: true
 *         thumbnailUrl:
 *           type: string
 *           format: url
 *           nullable: true
 *         caption:
 *           type: string
 *           nullable: true
 *         sortOrder:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 *     RoomListItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         pricePerNight:
 *           type: number
 *         bedType:
 *           type: string
 *           enum: [SINGLE, DOUBLE, QUEEN, KING, TWIN, FAMILY, SUITE]
 *         maxGuests:
 *           type: integer
 *         photos:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomPhoto'
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *         sortOrder:
 *           type: integer
 */
