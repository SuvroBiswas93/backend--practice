/** @swagger
 * tags:
 *   name: Event Halls
 *   description: Hotel event hall and venue management APIs
 *
 * components:
 *   schemas:
 *     EventHallAvailabilityStatus:
 *       type: string
 *       enum:
 *         - AVAILABLE
 *         - MAINTENANCE
 *         - CLOSED
 *     EventHallPricingType:
 *       type: string
 *       enum:
 *         - FREE
 *         - PER_HOUR
 *         - PER_SLOT
 *         - PER_DAY
 *     EventHallPricing:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         basePrice:
 *           type: number
 *           minimum: 0
 *           example: 1000
 *         hourlyPrice:
 *           type: number
 *           minimum: 0
 *           example: 150
 *         perDayPrice:
 *           type: number
 *           minimum: 0
 *           example: 5000
 *         amount:
 *           type: number
 *           minimum: 0
 *           example: 2000
 *         currency:
 *           type: string
 *           minLength: 3
 *           maxLength: 3
 *           example: USD
 *     EventHallCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - name
 *         - supportedEventTypes
 *         - priceName
 *         - priceType
 *         - pricing
 *         - availabilityDate
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *           example: Grand Ballroom
 *         location:
 *           type: string
 *           maxLength: 255
 *           example: Building A, Level 2
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           example: 500
 *         supportedEventTypes:
 *           type: array
 *           minItems: 1
 *           items:
 *             type: string
 *             enum: [WEDDING, CORPORATE, CONCERT, BIRTHDAY, CONFERENCE, POOL_PARTY, LIVE_EVENT, OTHER]
 *           example:
 *             - WEDDING
 *             - CORPORATE
 *             - CONFERENCE
 *         facilities:
 *           type: array
 *           items:
 *             type: string
 *             minLength: 1
 *             maxLength: 80
 *           default: []
 *           example:
 *             - Stage
 *             - Projector
 *             - SoundSystem
 *             - AC
 *         images:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *           default: []
 *           example:
 *             - https://example.com/halls/grand-ballroom.jpg
 *         priceName:
 *           type: string
 *           minLength: 1
 *           maxLength: 80
 *           example: Standard Pricing
 *         priceType:
 *           $ref: '#/components/schemas/EventHallPricingType'
 *         pricing:
 *           $ref: '#/components/schemas/EventHallPricing'
 *         availabilityDate:
 *           type: string
 *           format: date-time
 *           example: 2026-06-10T00:00:00.000Z
 *         availabilityStatus:
 *           $ref: '#/components/schemas/EventHallAvailabilityStatus'
 *     EventHallUpdateInput:
 *       type: object
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *         location:
 *           type: string
 *           maxLength: 255
 *         capacity:
 *           type: integer
 *           minimum: 1
 *         supportedEventTypes:
 *           type: array
 *           minItems: 1
 *           items:
 *             type: string
 *             enum: [WEDDING, CORPORATE, CONCERT, BIRTHDAY, CONFERENCE, POOL_PARTY, LIVE_EVENT, OTHER]
 *         facilities:
 *           type: array
 *           items:
 *             type: string
 *             minLength: 1
 *             maxLength: 80
 *         images:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *         priceName:
 *           type: string
 *           minLength: 1
 *           maxLength: 80
 *         priceType:
 *           $ref: '#/components/schemas/EventHallPricingType'
 *         pricing:
 *           $ref: '#/components/schemas/EventHallPricing'
 *         availabilityDate:
 *           type: string
 *           format: date-time
 *         availabilityStatus:
 *           $ref: '#/components/schemas/EventHallAvailabilityStatus'
 *     EventHall:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         name:
 *           type: string
 *           example: Grand Ballroom
 *         slug:
 *           type: string
 *           example: grand-ballroom
 *         location:
 *           type: string
 *           nullable: true
 *           example: Building A, Level 2
 *         capacity:
 *           type: integer
 *           nullable: true
 *           example: 500
 *         supportedEventTypes:
 *           type: array
 *           items:
 *             type: string
 *             enum: [WEDDING, CORPORATE, CONCERT, BIRTHDAY, CONFERENCE, POOL_PARTY, LIVE_EVENT, OTHER]
 *           example:
 *             - WEDDING
 *             - CORPORATE
 *         facilities:
 *           type: array
 *           items:
 *             type: string
 *           example:
 *             - Stage
 *             - Projector
 *         images:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *           example:
 *             - https://example.com/halls/grand-ballroom.jpg
 *         priceName:
 *           type: string
 *           example: Standard Pricing
 *         priceType:
 *           $ref: '#/components/schemas/EventHallPricingType'
 *         pricing:
 *           type: object
 *           additionalProperties: true
 *           example:
 *             basePrice: 1000
 *             hourlyPrice: 150
 *             perDayPrice: 5000
 *         availabilityDate:
 *           type: string
 *           format: date-time
 *         availabilityStatus:
 *           $ref: '#/components/schemas/EventHallAvailabilityStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     EventHallAvailability:
 *       type: object
 *       properties:
 *         hall:
 *           $ref: '#/components/schemas/EventHall'
 *         requestedRange:
 *           type: object
 *           properties:
 *             startDate:
 *               type: string
 *               format: date-time
 *               example: 2026-06-10T18:00:00.000Z
 *             endDate:
 *               type: string
 *               format: date-time
 *               example: 2026-06-10T23:00:00.000Z
 *         isAvailable:
 *           type: boolean
 *           example: true
 *         conflictingEvents:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *                 format: uuid
 *               title:
 *                 type: string
 *               eventStatus:
 *                 $ref: '#/components/schemas/EventStatus'
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               endDate:
 *                 type: string
 *                 format: date-time
 *     EventHallSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/EventHall'
 *     EventHallListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventHall'
 *     EventHallAvailabilitySuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall availability fetched successfully
 *         data:
 *           $ref: '#/components/schemas/EventHallAvailability'
 *     EventHallDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event hall deleted successfully
 *     EventHallErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: object
 *           nullable: true
 */

/** @swagger
 * /events/halls:
 *   post:
 *     summary: Create an event hall
 *     description: Creates a hotel event hall. The service verifies that the hotel exists, generates a slug from the hall name, and keeps the slug unique per hotel.
 *     tags: [Event Halls]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallCreateInput'
 *     responses:
 *       201:
 *         description: Event hall created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallSuccessResponse'
 *       400:
 *         description: Invalid event hall data, hotel not found, or duplicate hall name for the hotel
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 *   get:
 *     summary: List event halls
 *     description: Returns event halls filtered by hotel, availability status, or supported event type.
 *     tags: [Event Halls]
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by hotel id.
 *       - in: query
 *         name: availabilityStatus
 *         schema:
 *           $ref: '#/components/schemas/EventHallAvailabilityStatus'
 *         required: false
 *         description: Filter by hall availability status.
 *       - in: query
 *         name: supportedEventType
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter halls that support this event type.
 *     responses:
 *       200:
 *         description: Event halls fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallListSuccessResponse'
 *       400:
 *         description: Invalid event hall query
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 */

/** @swagger
 * /events/halls/{id}/availability:
 *   get:
 *     summary: Check event hall availability
 *     description: Checks whether a hall is AVAILABLE and has no active overlapping APPROVED, SCHEDULED, or LIVE events in the requested date range.
 *     tags: [Event Halls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 22222222-2222-4222-8222-222222222222
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         example: 2026-06-10T18:00:00.000Z
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         example: 2026-06-10T23:00:00.000Z
 *     responses:
 *       200:
 *         description: Event hall availability fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallAvailabilitySuccessResponse'
 *       400:
 *         description: Invalid event hall availability query or event hall not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 */

/** @swagger
 * /events/halls/{slug}:
 *   get:
 *     summary: Get event hall by slug
 *     description: Returns an event hall by slug. Pass hotelId as a query parameter when multiple hotels may have the same hall slug.
 *     tags: [Event Halls]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *         example: grand-ballroom
 *       - in: query
 *         name: hotelId
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Optional hotel id filter.
 *     responses:
 *       200:
 *         description: Event hall fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallSuccessResponse'
 *       400:
 *         description: Invalid event hall slug
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 *       404:
 *         description: Event hall not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 */

/** @swagger
 * /events/halls/{id}:
 *   get:
 *     summary: Get event hall by id
 *     tags: [Event Halls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 22222222-2222-4222-8222-222222222222
 *     responses:
 *       200:
 *         description: Event hall fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallSuccessResponse'
 *       404:
 *         description: Event hall not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 *   patch:
 *     summary: Update an event hall
 *     description: Updates an event hall by id. The service verifies hotel existence, slug uniqueness, and prevents reducing capacity below active assigned event capacity.
 *     tags: [Event Halls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 22222222-2222-4222-8222-222222222222
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventHallUpdateInput'
 *     responses:
 *       200:
 *         description: Event hall updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallSuccessResponse'
 *       400:
 *         description: Invalid update data, event hall not found, hotel not found, duplicate hall name, or invalid capacity change
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 *   delete:
 *     summary: Delete an event hall
 *     description: Deletes an event hall by id. Deletion is blocked when APPROVED, SCHEDULED, or LIVE events are assigned to the hall.
 *     tags: [Event Halls]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 22222222-2222-4222-8222-222222222222
 *     responses:
 *       200:
 *         description: Event hall deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallDeleteSuccessResponse'
 *       400:
 *         description: Invalid event hall id, delete failure, or active events are assigned
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventHallErrorResponse'
 */

export const eventHallSwagger = {};
