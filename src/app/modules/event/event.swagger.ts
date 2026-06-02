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
 *         - title
 *         - typeId
 *         - startDate
 *         - endDate
 *         - capacity
 *         - ticketPrice
 *       properties:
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
 *           description: Optional. Defaults to the EventStatus row named DRAFT.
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
 *     EventUpdateInput:
 *       type: object
 *       properties:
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
 *         bookedSeats:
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventCreateInput'
 *     responses:
 *       201:
 *         description: Event created successfully
 *   get:
 *     summary: List events
 *     tags: [Events]
 *     parameters:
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
 *     responses:
 *       200:
 *         description: Live events fetched successfully
 */

/** @swagger
 * /events/{slug}:
 *   get:
 *     summary: Get event by slug
 *     tags: [Events]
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
 *     responses:
 *       200:
 *         description: Event archived successfully
 */

export const eventSwagger = {};
