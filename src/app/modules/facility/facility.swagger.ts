/** @swagger
 * tags:
 *   name: Facilities
 *   description: Hotel facility management APIs
 *
 * components:
 *   schemas:
 *     FacilityType:
 *       type: string
 *       enum:
 *         - POOL
 *         - GYM
 *         - SPA
 *         - SAUNA
 *         - ROOFTOP_LOUNGE
 *         - TENNIS_COURT
 *         - RESTAURANT
 *         - BAR
 *         - CONFERENCE_ROOM
 *         - BUSINESS_CENTER
 *         - GARDEN
 *         - PARKING
 *         - CONCIERGE
 *         - OTHER
 *     FacilityCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - type
 *         - title
 *         - priceType
 *         - price
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         type:
 *           $ref: '#/components/schemas/FacilityType'
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *           example: Olympic Swimming Pool
 *         priceType:
 *           type: string
 *           example: PER_DAY
 *         price:
 *           type: number
 *           minimum: 0
 *           example: 50
 *     FacilityUpdateInput:
 *       type: object
 *       properties:
 *         type:
 *           $ref: '#/components/schemas/FacilityType'
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *           example: Olympic Swimming Pool
 *         priceType:
 *           type: string
 *           example: PER_DAY
 *         price:
 *           type: number
 *           minimum: 0
 *           example: 50
 *     Facility:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hotelId:
 *           type: string
 *           format: uuid
 *         type:
 *           $ref: '#/components/schemas/FacilityType'
 *         title:
 *           type: string
 *         priceType:
 *           type: string
 *         price:
 *           type: number
 *         hotel:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             name:
 *               type: string
 *             slug:
 *               type: string
 *
 * /facilities:
 *   post:
 *     tags:
 *       - Facilities
 *     summary: Create a new facility
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FacilityCreateInput'
 *     responses:
 *       201:
 *         description: Facility created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Facility'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 *   get:
 *     tags:
 *       - Facilities
 *     summary: Get all facilities with pagination
 *     parameters:
 *       - name: hotelId
 *         in: query
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: type
 *         in: query
 *         schema:
 *           $ref: '#/components/schemas/FacilityType'
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Facilities fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Facility'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Server error
 *
 * /facilities/{id}:
 *   get:
 *     tags:
 *       - Facilities
 *     summary: Get facility by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Facility fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Facility'
 *       404:
 *         description: Facility not found
 *       500:
 *         description: Server error
 *   patch:
 *     tags:
 *       - Facilities
 *     summary: Update facility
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
 *             $ref: '#/components/schemas/FacilityUpdateInput'
 *     responses:
 *       200:
 *         description: Facility updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Facility'
 *       404:
 *         description: Facility not found
 *       500:
 *         description: Server error
 *   delete:
 *     tags:
 *       - Facilities
 *     summary: Delete facility
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Facility deleted successfully
 *       404:
 *         description: Facility not found
 *       500:
 *         description: Server error
 */
