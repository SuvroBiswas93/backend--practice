/** @swagger
 * tags:
 *   name: Room Amenities
 *   description: Amenity management APIs for room types
 *
 * components:
 *   schemas:
 *     Amenity:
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
 *         description:
 *           type: string
 *           nullable: true
 *         category:
 *           type: string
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
 *           $ref: '#/components/schemas/Amenity'
 *     AmenitySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RoomTypeAmenity'
 *     AmenityListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Amenity'
 */

/** @swagger
 * /rooms/amenities:
 *   get:
 *     summary: List all amenities
 *     tags: [Room Amenities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search amenities by name
 *     responses:
 *       200:
 *         description: Amenities fetched successfully
 */

/** @swagger
 * /rooms/amenities/{amenityId}:
 *   get:
 *     summary: Get a single amenity by ID
 *     tags: [Room Amenities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Amenity ID
 *     responses:
 *       200:
 *         description: Amenity fetched successfully
 *       404:
 *         description: Amenity not found
 */

/** @swagger
 * /rooms/{id}/amenities/{amenityId}:
 *   post:
 *     summary: Add an amenity to a room type
 *     tags: [Room Amenities]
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
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Amenity ID
 *     responses:
 *       201:
 *         description: Amenity added successfully
 *       404:
 *         description: Room type or amenity not found
 *   patch:
 *     summary: Update an amenity link for a room type
 *     tags: [Room Amenities]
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
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Amenity ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               icon:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Amenity link updated successfully
 *       404:
 *         description: Room type or amenity link not found
 *   delete:
 *     summary: Remove an amenity from a room type
 *     tags: [Room Amenities]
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
 *       - in: path
 *         name: amenityId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Amenity ID
 *     responses:
 *       200:
 *         description: Amenity removed successfully
 *       404:
 *         description: Room type or amenity link not found
 */

export const amenitySwagger = {};
