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
 *         - SWIMMING_POOL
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
 *     PricingType:
 *       type: string
 *       enum:
 *         - FREE
 *         - PER_HOUR
 *         - PER_SLOT
 *         - PER_DAY
 *     FacilityAvailabilityStatus:
 *       type: string
 *       enum:
 *         - AVAILABLE
 *         - MAINTENANCE
 *         - CLOSED
 *     FacilityPricing:
 *       type: object
 *       required:
 *         - priceType
 *         - amount
 *       properties:
 *         priceType:
 *           $ref: '#/components/schemas/PricingType'
 *         amount:
 *           type: number
 *           minimum: 0
 *           example: 50
 *     OpeningHours:
 *       type: object
 *       properties:
 *         days:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Monday", "Tuesday", "Wednesday"]
 *         open:
 *           type: string
 *           pattern: "^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
 *           example: "09:00"
 *         close:
 *           type: string
 *           pattern: "^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
 *           example: "22:00"
 *     FacilityCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - type
 *         - title
 *         - pricing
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
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *           example: Beautiful Olympic-sized swimming pool with heated water
 *         images:
 *           type: array
 *           items:
 *             type: string
 *             format: url
 *           example:
 *             - https://cdn.example.com/pool-1.jpg
 *             - https://cdn.example.com/pool-2.jpg
 *         pricing:
 *           $ref: '#/components/schemas/FacilityPricing'
 *         availabilityStatus:
 *           $ref: '#/components/schemas/FacilityAvailabilityStatus'
 *         openingHours:
 *           $ref: '#/components/schemas/OpeningHours'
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
 *         description:
 *           type: string
 *           nullable: true
 *         images:
 *           type: array
 *           items:
 *             type: string
 *         pricing:
 *           $ref: '#/components/schemas/FacilityPricing'
 *         availabilityStatus:
 *           $ref: '#/components/schemas/FacilityAvailabilityStatus'
 *         openingHours:
 *           type: object
 *           nullable: true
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
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 * /api/v1/facilities:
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
 *       - name: availabilityStatus
 *         in: query
 *         schema:
 *           $ref: '#/components/schemas/FacilityAvailabilityStatus'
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
 * /api/v1/facilities/{id}:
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
 *             $ref: '#/components/schemas/FacilityCreateInput'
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
