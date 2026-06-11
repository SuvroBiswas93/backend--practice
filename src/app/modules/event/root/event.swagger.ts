/** @swagger
 * tags:
 *   name: Events
 *   description: Event management APIs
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
 *         image:
 *           type: string
 *           format: uri
 *     EventRelationLookup:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *     EventCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - title
 *         - typeId
 *         - startDate
 *         - endDate
 *         - capacity
 *         - ticketPrice
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         hallId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 22222222-2222-4222-8222-222222222222
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *           example: Luxury Wedding Night
 *         typeId:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         statusId:
 *           type: string
 *           format: uuid
 *           description: Optional. Defaults to the EventStatus row named DRAFT.
 *           example: 44444444-4444-4444-8444-444444444444
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *           example: Premium wedding event with dinner and live music.
 *         startDate:
 *           type: string
 *           format: date-time
 *           example: 2026-06-10T18:00:00.000Z
 *         endDate:
 *           type: string
 *           format: date-time
 *           example: 2026-06-10T23:00:00.000Z
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           example: 300
 *         ticketPrice:
 *           type: number
 *           minimum: 0
 *           example: 150
 *         thumbnail:
 *           type: string
 *           format: uri
 *           nullable: true
 *           example: https://example.com/event-thumbnail.jpg
 *         gallery:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *           example:
 *             - https://example.com/gallery-1.jpg
 *             - https://example.com/gallery-2.jpg
 *         organizerId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 55555555-5555-4555-8555-555555555555
 *     EventUpdateInput:
 *       type: object
 *       properties:
 *         hotelId:
 *           type: string
 *           format: uuid
 *         hallId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 160
 *         typeId:
 *           type: string
 *           format: uuid
 *         statusId:
 *           type: string
 *           format: uuid
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         capacity:
 *           type: integer
 *           minimum: 1
 *         ticketPrice:
 *           type: number
 *           minimum: 0
 *         thumbnail:
 *           type: string
 *           format: uri
 *           nullable: true
 *         gallery:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *         organizerId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *     Event:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         hotelId:
 *           type: string
 *           format: uuid
 *         hallId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         title:
 *           type: string
 *         slug:
 *           type: string
 *         typeId:
 *           type: string
 *           format: uuid
 *         statusId:
 *           type: string
 *           format: uuid
 *         description:
 *           type: string
 *           nullable: true
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         capacity:
 *           type: integer
 *         ticketPrice:
 *           type: string
 *           example: "150.00"
 *         thumbnail:
 *           type: string
 *           format: uri
 *           nullable: true
 *         organizerId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         type:
 *           $ref: '#/components/schemas/EventRelationLookup'
 *         status:
 *           $ref: '#/components/schemas/EventRelationLookup'
 *         gallery:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventGallery'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         isLive:
 *           type: boolean
 *     EventSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Event'
 *     EventListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Event'
 *     EventDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *     EventErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /events:
 *   post:
 *     summary: Create an event
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventCreateInput'
 *           example:
 *             hotelId: 11111111-1111-4111-8111-111111111111
 *             title: Luxury Wedding Night
 *             typeId: 33333333-3333-4333-8333-333333333333
 *             statusId: 44444444-4444-4444-8444-444444444444
 *             hallId: 22222222-2222-4222-8222-222222222222
 *             description: Premium wedding event with dinner and live music.
 *             startDate: 2026-06-10T18:00:00.000Z
 *             endDate: 2026-06-10T23:00:00.000Z
 *             capacity: 300
 *             ticketPrice: 150
 *             thumbnail: https://example.com/event-thumbnail.jpg
 *             gallery:
 *               - https://example.com/gallery-1.jpg
 *               - https://example.com/gallery-2.jpg
 *             organizerId: 55555555-5555-4555-8555-555555555555
 *     responses:
 *       201:
 *         description: Event created successfully
 *   get:
 *     summary: List events
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: hallId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: typeId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: statusId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: organizerId
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: live
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *     responses:
 *       200:
 *         description: Events fetched successfully
 */

/** @swagger
 * /events/live:
 *   get:
 *     summary: List live events
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Live events fetched successfully
 */

/** @swagger
 * /events/{slug}:
 *   get:
 *     summary: Get event by slug
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Event fetched successfully
 *       404:
 *         description: Event not found
 */

/** @swagger
 * /events/{id}:
 *   patch:
 *     summary: Update an event
 *     tags: [Events]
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
 *             $ref: '#/components/schemas/EventUpdateInput'
 *     responses:
 *       200:
 *         description: Event updated successfully
 *   delete:
 *     summary: Delete an event
 *     tags: [Events]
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
 *         description: Event deleted successfully
 */

/** @swagger
 * /events/{id}/approve:
 *   post:
 *     summary: Approve an event
 *     description: Moves an event from PENDING_APPROVAL to APPROVED by EventStatus.name.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Event approved successfully
 */

/** @swagger
 * /events/{id}/publish:
 *   post:
 *     summary: Publish an event
 *     description: Moves an APPROVED or SCHEDULED event to SCHEDULED by EventStatus.name.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Event published successfully
 */

/** @swagger
 * /events/{id}/archive:
 *   post:
 *     summary: Archive an event
 *     description: Moves an event to ARCHIVED by EventStatus.name.
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Event archived successfully
 */

export const eventSwagger = {};
