/** @swagger
 * tags:
 *   name: Events
 *   description: Hotel event management APIs
 *
 * components:
 *   schemas:
 *     EventType:
 *       type: string
 *       enum:
 *         - WEDDING
 *         - CORPORATE
 *         - CONCERT
 *         - BIRTHDAY
 *         - CONFERENCE
 *         - POOL_PARTY
 *         - LIVE_EVENT
 *         - OTHER
 *     EventStatus:
 *       type: string
 *       enum:
 *         - DRAFT
 *         - PENDING_APPROVAL
 *         - APPROVED
 *         - SCHEDULED
 *         - LIVE
 *         - COMPLETED
 *         - ARCHIVED
 *     EventOrganizerInfo:
 *       type: object
 *       additionalProperties: false
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 120
 *           example: Hotel Events Team
 *         phone:
 *           type: string
 *           minLength: 3
 *           maxLength: 30
 *           example: "+8801700000000"
 *         email:
 *           type: string
 *           format: email
 *           example: events@example.com
 *     EventCreateInput:
 *       type: object
 *       required:
 *         - hotelId
 *         - title
 *         - type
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
 *         type:
 *           $ref: '#/components/schemas/EventType'
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *           example: Premium wedding event with dinner and live music.
 *         eventStatus:
 *           type: string
 *           enum:
 *             - DRAFT
 *             - PENDING_APPROVAL
 *           default: DRAFT
 *           example: PENDING_APPROVAL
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
 *           default: []
 *           example:
 *             - https://example.com/gallery-1.jpg
 *             - https://example.com/gallery-2.jpg
 *         organizerInfo:
 *           $ref: '#/components/schemas/EventOrganizerInfo'
 *         createdBy:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 33333333-3333-4333-8333-333333333333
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
 *         type:
 *           $ref: '#/components/schemas/EventType'
 *         description:
 *           type: string
 *           nullable: true
 *           maxLength: 5000
 *         eventStatus:
 *           $ref: '#/components/schemas/EventStatus'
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
 *         organizerInfo:
 *           $ref: '#/components/schemas/EventOrganizerInfo'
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
 *           example: luxury-wedding-night
 *         type:
 *           $ref: '#/components/schemas/EventType'
 *         description:
 *           type: string
 *           nullable: true
 *         eventStatus:
 *           $ref: '#/components/schemas/EventStatus'
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         capacity:
 *           type: integer
 *         bookedSeats:
 *           type: integer
 *         ticketPrice:
 *           oneOf:
 *             - type: number
 *             - type: string
 *           example: "150"
 *         thumbnail:
 *           type: string
 *           format: uri
 *           nullable: true
 *         gallery:
 *           type: array
 *           items:
 *             type: string
 *             format: uri
 *         organizerInfo:
 *           type: object
 *           nullable: true
 *           additionalProperties: true
 *         createdBy:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         isLive:
 *           type: boolean
 *           description: Derived from current time between startDate and endDate.
 *     EventSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Event'
 *     EventListSuccessResponse:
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
 *             $ref: '#/components/schemas/Event'
 *     EventDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Event deleted successfully
 *     EventErrorResponse:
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
 * /events:
 *   post:
 *     summary: Create an event
 *     description: Creates a hotel event. If hallId is provided, the service validates hall ownership, availability, supported event type, capacity, and time conflicts.
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventCreateInput'
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid input, missing hotel, invalid hall, unsupported hall event type, capacity overflow, or hall time conflict
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 *   get:
 *     summary: List events
 *     description: Returns events filtered by hotel, status, type, or live window. Archived events are excluded unless a status filter is provided.
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: false
 *         description: Filter by hotel id.
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/EventStatus'
 *         required: false
 *         description: Filter by event status.
 *       - in: query
 *         name: type
 *         schema:
 *           $ref: '#/components/schemas/EventType'
 *         required: false
 *         description: Filter by event type.
 *       - in: query
 *         name: live
 *         schema:
 *           type: string
 *           enum:
 *             - "true"
 *             - "false"
 *         required: false
 *         description: When true, returns events active in the current time window with SCHEDULED or LIVE status.
 *     responses:
 *       200:
 *         description: Events fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventListSuccessResponse'
 *       400:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/live:
 *   get:
 *     summary: List live events
 *     description: Returns events whose current time is between startDate and endDate and whose status is SCHEDULED or LIVE.
 *     tags: [Events]
 *     responses:
 *       200:
 *         description: Live events fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventListSuccessResponse'
 *       400:
 *         description: Failed to fetch live events
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/{slug}:
 *   get:
 *     summary: Get event by slug
 *     description: Returns a non-archived event by its slug.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *         example: luxury-wedding-night
 *     responses:
 *       200:
 *         description: Event fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid event slug
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/{id}:
 *   patch:
 *     summary: Update an event
 *     description: Updates an event by id. When hall, type, dates, capacity, or hotel changes, hall compatibility and conflict rules are rechecked.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 44444444-4444-4444-8444-444444444444
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventUpdateInput'
 *     responses:
 *       200:
 *         description: Event updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid update data, event not found, missing hotel, invalid hall, unsupported hall event type, capacity overflow, or hall time conflict
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 *   delete:
 *     summary: Delete an event
 *     description: Deletes an event by id.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 44444444-4444-4444-8444-444444444444
 *     responses:
 *       200:
 *         description: Event deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventDeleteSuccessResponse'
 *       400:
 *         description: Invalid event id or delete failure
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/{id}/approve:
 *   post:
 *     summary: Approve an event
 *     description: Moves an event from PENDING_APPROVAL to APPROVED.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 44444444-4444-4444-8444-444444444444
 *     responses:
 *       200:
 *         description: Event approved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid event id, event not found, or event is not pending approval
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/{id}/publish:
 *   post:
 *     summary: Publish an event
 *     description: Moves an APPROVED or already SCHEDULED event to SCHEDULED so it appears in public listings.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 44444444-4444-4444-8444-444444444444
 *     responses:
 *       200:
 *         description: Event published successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid event id, event not found, or event is not approved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

/** @swagger
 * /events/{id}/archive:
 *   post:
 *     summary: Archive an event
 *     description: Moves an event to ARCHIVED status.
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: 44444444-4444-4444-8444-444444444444
 *     responses:
 *       200:
 *         description: Event archived successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSuccessResponse'
 *       400:
 *         description: Invalid event id, event not found, or archive failure
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventErrorResponse'
 */

export const eventSwagger = {};
