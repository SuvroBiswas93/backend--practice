/**
 * @swagger
 * tags:
 *   name: Reservation Services
 *   description: Hotel reservation service management APIs (add-on services like room service, spa, etc.)
 */

/**
 * @swagger
 * /reservations/services:
 *   get:
 *     summary: Get all reservation services
 *     description: Returns a paginated list of reservation services. Supports filtering by reservationId and serviceId, and search by service name.
 *     tags: [Reservation Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by service name
 *       - in: query
 *         name: reservationId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by reservation ID
 *       - in: query
 *         name: serviceId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by hotel service ID
 *     responses:
 *       200:
 *         description: List of reservation services with pagination metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reservation services fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReservationServiceDetail'
 *                 meta:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /reservations/services/{id}:
 *   get:
 *     summary: Get a reservation service by ID
 *     description: Returns a single reservation service with full details including reservation and hotel service information.
 *     tags: [Reservation Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation service ID
 *     responses:
 *       200:
 *         description: Reservation service details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reservation service fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationServiceDetail'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a reservation service
 *     description: Partially update reservation service fields.
 *     tags: [Reservation Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation service ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateReservationServiceBody'
 *     responses:
 *       200:
 *         description: Reservation service updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reservation service updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationServiceDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a reservation service
 *     description: Permanently deletes a reservation service.
 *     tags: [Reservation Services]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation service ID
 *     responses:
 *       200:
 *         description: Reservation service deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reservation service deleted successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /reservations/services:
 *   post:
 *     summary: Create a new reservation service
 *     description: Creates a new reservation service (add-on service) for a reservation.
 *     tags: [Reservation Services]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReservationServiceBody'
 *     responses:
 *       201:
 *         description: Reservation service created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Reservation service created successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationServiceDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateReservationServiceBody:
 *       type: object
 *       required:
 *         - reservationId
 *         - serviceName
 *         - quantity
 *         - unitPrice
 *         - totalPrice
 *       properties:
 *         reservationId:
 *           type: string
 *           format: uuid
 *           description: ID of the reservation
 *         serviceId:
 *           type: string
 *           format: uuid
 *           description: Optional ID of the hotel service from catalogue
 *         serviceName:
 *           type: string
 *           maxLength: 255
 *           description: Name of the service
 *           example: Room Service
 *         quantity:
 *           type: integer
 *           minimum: 1
 *           description: Quantity of the service
 *           example: 2
 *         unitPrice:
 *           type: number
 *           minimum: 0
 *           description: Price per unit
 *           example: 25.00
 *         totalPrice:
 *           type: number
 *           minimum: 0
 *           description: Total price (quantity x unitPrice)
 *           example: 50.00
 *
 *     UpdateReservationServiceBody:
 *       type: object
 *       properties:
 *         serviceId:
 *           type: string
 *           format: uuid
 *         serviceName:
 *           type: string
 *           maxLength: 255
 *         quantity:
 *           type: integer
 *           minimum: 1
 *         unitPrice:
 *           type: number
 *           minimum: 0
 *         totalPrice:
 *           type: number
 *           minimum: 0
 *
 *     ReservationServiceDetail:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         reservationId:
 *           type: string
 *           format: uuid
 *         serviceId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         serviceName:
 *           type: string
 *         quantity:
 *           type: integer
 *         unitPrice:
 *           type: number
 *           format: decimal
 *         totalPrice:
 *           type: number
 *           format: decimal
 *         createdAt:
 *           type: string
 *           format: date-time
 *         reservation:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             status:
 *               type: string
 *             guest:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 firstName:
 *                   type: string
 *                 lastName:
 *                   type: string
 *                 email:
 *                   type: string
 *         hotelService:
 *           type: object
 *           nullable: true
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             name:
 *               type: string
 *             category:
 *               type: string
 *
 *     PaginationMeta:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         total:
 *           type: integer
 *           example: 42
 *         totalPage:
 *           type: integer
 *           example: 5
 *
 *   responses:
 *     NotFound:
 *       description: Resource not found
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: Reservation service not found
 *
 *     ValidationError:
 *       description: Validation failed
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: Validation failed
 *               errorSources:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     field:
 *                       type: string
 *                     message:
 *                       type: string
 */

export {};
