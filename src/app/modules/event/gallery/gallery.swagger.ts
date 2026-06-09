/**
 * @swagger
 * tags:
 *   name: Event Gallery
 *   description: Event gallery and media management APIs
 *
 * components:
 *   schemas:
 *     EventGallery:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         eventId:
 *           type: string
 *           format: uuid
 *         imageUrl:
 *           type: string
 *           format: uri
 *         event:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             title:
 *               type: string
 *             slug:
 *               type: string
 *
 *     EventGalleryCreateInput:
 *       type: object
 *       required:
 *         - eventId
 *         - imageUrl
 *       properties:
 *         eventId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         imageUrl:
 *           type: string
 *           format: uri
 *           example: https://example.com/images/event-photo.jpg
 *
 *     EventGalleryUpdateInput:
 *       type: object
 *       properties:
 *         eventId:
 *           type: string
 *           format: uuid
 *         imageUrl:
 *           type: string
 *           format: uri
 *
 *     EventGalleryResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventGallery'
 *
 *     EventGalleryListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventGallery'
 */

/**
 * @swagger
 * /events/gallery:
 *   get:
 *     summary: List event gallery items
 *     tags: [Event Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: eventId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by event ID
 *     responses:
 *       200:
 *         description: Event gallery items fetched successfully
 *   post:
 *     summary: Create an event gallery item
 *     tags: [Event Gallery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventGalleryCreateInput'
 *     responses:
 *       201:
 *         description: Event gallery item created successfully
 *       404:
 *         description: Event not found
 *
 * /events/gallery/{id}:
 *   get:
 *     summary: Get event gallery item by ID
 *     tags: [Event Gallery]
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
 *         description: Event gallery item fetched successfully
 *       404:
 *         description: Gallery item not found
 *   patch:
 *     summary: Update an event gallery item
 *     tags: [Event Gallery]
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
 *             $ref: '#/components/schemas/EventGalleryUpdateInput'
 *     responses:
 *       200:
 *         description: Event gallery item updated successfully
 *       404:
 *         description: Gallery item or event not found
 *   delete:
 *     summary: Delete an event gallery item
 *     tags: [Event Gallery]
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
 *         description: Event gallery item deleted successfully
 *       404:
 *         description: Gallery item not found
 */
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /galleries:
 *   post:
 *     summary: Create new gallery item
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GalleryCreateInput'
 *     responses:
 *       201:
 *         description: Gallery item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: Gallery item created successfully
 *                 data:
 *                   $ref: '#/components/schemas/GalleryResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *
 *   get:
 *     summary: Get all gallery items with pagination
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: hotelId
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: type
 *         in: query
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/GalleryType'
 *       - name: mediaType
 *         in: query
 *         required: false
 *         schema:
 *           $ref: '#/components/schemas/MediaType'
 *       - name: uploadedBy
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: page
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *       - name: sortBy
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt]
 *           default: createdAt
 *       - name: sortOrder
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Gallery items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GalleryResponse'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     pages:
 *                       type: integer
 *
 * /galleries/{id}:
 *   get:
 *     summary: Get gallery item by ID
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Gallery item retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/GalleryResponse'
 *       404:
 *         description: Gallery item not found
 *
 *   patch:
 *     summary: Update gallery item
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GalleryUpdateInput'
 *     responses:
 *       200:
 *         description: Gallery item updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/GalleryResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Gallery item not found
 *
 *   delete:
 *     summary: Delete gallery item
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Gallery item deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Gallery item not found
 *
 * /galleries/type/filter:
 *   get:
 *     summary: Get gallery items by type
 *     tags: [Gallery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: hotelId
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: type
 *         in: query
 *         required: true
 *         schema:
 *           $ref: '#/components/schemas/GalleryType'
 *       - name: limit
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Gallery items by type retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GalleryResponse'
 *       400:
 *         description: Bad request
 */
