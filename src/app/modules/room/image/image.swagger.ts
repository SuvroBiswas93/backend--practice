/** @swagger
 * tags:
 *   name: Room Images
 *   description: Room image management APIs
 *
 * components:
 *   schemas:
 *     RoomImage:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         url:
 *           type: string
 *           format: uri
 *         roomId:
 *           type: string
 *           format: uuid
 *     RoomImageSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/RoomImage'
 *     RoomImageListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomImage'
 *     RoomImageUpdateInput:
 *       type: object
 *       properties:
 *         roomId:
 *           type: string
 *           format: uuid
 *           description: New room ID to move the image to
 *     RoomImageDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *     RoomImageErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /rooms/images:
 *   get:
 *     summary: Get all room images for a hotel
 *     description: |
 *       - **Hotel Owner**: Returns all room images for their assigned hotel.
 *       - **Super Admin**: Returns all room images across all hotels.
 *     tags: [Room Images]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All room images fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RoomImageListSuccessResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Insufficient permissions
 */

/** @swagger
 * /rooms/images/{id}:
 *   get:
 *     summary: Get all images for a room
 *     tags: [Room Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *     responses:
 *       200:
 *         description: Images fetched successfully
 *   post:
 *     summary: Upload an image for a room (multipart)
 *     tags: [Room Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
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
 */

/** @swagger
 * /rooms/images/{id}/{imageId}:
 *   patch:
 *     summary: Update a room image
 *     tags: [Room Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Image ID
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
 *       200:
 *         description: Image updated successfully
 *       400:
 *         description: Invalid input or validation error
 *       404:
 *         description: Image not found
 *   delete:
 *     summary: Delete a room image
 *     tags: [Room Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Room ID
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Image ID
 *     responses:
 *       200:
 *         description: Image deleted successfully
 *       404:
 *         description: Image not found
 */

export const imageSwagger = {};
