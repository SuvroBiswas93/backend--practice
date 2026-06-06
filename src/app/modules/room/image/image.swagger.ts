/**
 * @swagger
 * tags:
 *   - name: Room Images
 *     description: Room image management
 */

/**
 * @swagger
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
