/**
 * @swagger
 * tags:
 *   name: Reservations
 *   description: Hotel reservation management APIs (read, update, status change, delete)
 */

/**
 * @swagger
 * /reservations:
 *   get:
 *     summary: Get all reservations
 *     description: Returns a paginated list of reservations. Supports filtering by status and guestId, and full-text search on guest name/email.
 *     tags: [Reservations]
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
 *         description: Search by guest name or email
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW, REFUNDED]
 *         description: Filter by reservation status
 *       - in: query
 *         name: guestId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by guest ID
 *     responses:
 *       200:
 *         description: List of reservations with pagination metadata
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
 *                   example: Reservations fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ReservationSummary'
 *                 meta:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */

/**
 * @swagger
 * /reservations/{id}:
 *   get:
 *     summary: Get a reservation by ID
 *     description: Returns a single reservation with full details including guest, rooms, payments, children, and add-on services.
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Reservation details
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
 *                   example: Reservation fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationDetail'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a reservation
 *     description: Partially update reservation fields. Cannot update reservations in terminal statuses (CANCELLED, CHECKED_OUT, REFUNDED, NO_SHOW).
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateReservationBody'
 *     responses:
 *       200:
 *         description: Reservation updated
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
 *                   example: Reservation updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Soft delete a reservation
 *     description: Marks a reservation as deleted (sets deletedAt). Cannot delete a reservation with status CHECKED_IN.
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Reservation deleted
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
 *                   example: Reservation deleted successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /reservations/{id}/status:
 *   patch:
 *     summary: Update reservation status
 *     description: Change the booking status of a reservation. Requires a cancellation reason when setting status to CANCELLED.
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Reservation ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateReservationStatusBody'
 *     responses:
 *       200:
 *         description: Status updated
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
 *                   example: Reservation status updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/ReservationDetail'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     UpdateReservationBody:
 *       type: object
 *       properties:
 *         roomId:
 *           type: string
 *           format: uuid
 *         guestId:
 *           type: string
 *           format: uuid
 *         childrenId:
 *           type: string
 *           format: uuid
 *         guestCount:
 *           type: integer
 *           minimum: 1
 *           example: 2
 *         discountAmount:
 *           type: number
 *           minimum: 0
 *           example: 50.00
 *         specialRequests:
 *           type: string
 *           maxLength: 1000
 *           example: Late check-in, high floor preferred
 *         subtotal:
 *           type: number
 *           minimum: 0
 *           example: 400.00
 *         couponCodeId:
 *           type: string
 *           format: uuid
 *         totalPrice:
 *           type: number
 *           minimum: 0
 *           example: 350.00
 *         status:
 *           type: string
 *           enum: [PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW, REFUNDED]
 *         paymentId:
 *           type: string
 *           format: uuid
 *         paymentType:
 *           type: string
 *         cancelledAt:
 *           type: string
 *           format: date-time
 *         currencyId:
 *           type: string
 *           format: uuid
 *         cancelledByUserId:
 *           type: string
 *           format: uuid
 *         cancellationReason:
 *           type: string
 *           maxLength: 500
 *
 *     UpdateReservationStatusBody:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum: [PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW, REFUNDED]
 *           example: CONFIRMED
 *         cancelledAt:
 *           type: string
 *           format: date-time
 *         cancelledByUserId:
 *           type: string
 *           format: uuid
 *         cancellationReason:
 *           type: string
 *           maxLength: 500
 *           example: Guest requested cancellation
 *
 *     ReservationSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         roomId:
 *           type: string
 *           format: uuid
 *         guestId:
 *           type: string
 *           format: uuid
 *         childrenId:
 *           type: string
 *           format: uuid
 *         guestCount:
 *           type: integer
 *         status:
 *           type: string
 *         totalPrice:
 *           type: number
 *         couponCodeId:
 *           type: string
 *           format: uuid
 *         paymentId:
 *           type: string
 *           format: uuid
 *         currencyId:
 *           type: string
 *           format: uuid
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         deletedAt:
 *           type: string
 *           format: date-time
 *         guest:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             firstName:
 *               type: string
 *             lastName:
 *               type: string
 *             email:
 *               type: string
 *             phone:
 *               type: string
 *
 *     ReservationDetail:
 *       allOf:
 *         - $ref: '#/components/schemas/ReservationSummary'
 *         - type: object
 *           properties:
 *             specialRequests:
 *               type: string
 *             discountAmount:
 *               type: number
 *             subtotal:
 *               type: number
 *             paymentType:
 *               type: string
 *             cancelledAt:
 *               type: string
 *               format: date-time
 *             cancelledByUserId:
 *               type: string
 *               format: uuid
 *             cancellationReason:
 *               type: string
 *             reservationRooms:
 *               type: array
 *               items:
 *                 type: object
 *             children:
 *               type: array
 *               items:
 *                 type: object
 *             payments:
 *               type: array
 *               items:
 *                 type: object
 *             services:
 *               type: array
 *               items:
 *                 type: object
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
 *                 example: Reservation not found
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
