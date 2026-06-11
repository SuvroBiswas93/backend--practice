/** @swagger
 * tags:
 *   name: Event Bookings
 *   description: Event booking and ticket reservation APIs
 *
 * components:
 *   schemas:
 *     BookingStatus:
 *       type: string
 *       enum:
 *         - PENDING
 *         - CONFIRMED
 *         - CHECKED_IN
 *         - CHECKED_OUT
 *         - CANCELLED
 *         - NO_SHOW
 *         - REFUNDED
 *     PaymentStatus:
 *       type: string
 *       enum:
 *         - PENDING
 *         - PAID
 *         - FAILED
 *         - REFUNDED
 *         - PARTIALLY_PAID
 *     EventBookingCreateInput:
 *       type: object
 *       required:
 *         - userId
 *         - eventId
 *         - seats
 *       properties:
 *         userId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         eventId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         seats:
 *           type: integer
 *           minimum: 1
 *           example: 4
 *     EventBookingResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: 33333333-3333-4333-8333-333333333333
 *         userId:
 *           type: string
 *           format: uuid
 *           example: 22222222-2222-4222-8222-222222222222
 *         eventId:
 *           type: string
 *           format: uuid
 *           example: 11111111-1111-4111-8111-111111111111
 *         hotelId:
 *           type: string
 *           format: uuid
 *           example: 44444444-4444-4444-8444-444444444444
 *         seats:
 *           type: integer
 *           example: 4
 *         unitPrice:
 *           type: string
 *           example: "150.00"
 *         totalPrice:
 *           type: string
 *           example: "600.00"
 *         paymentStatus:
 *           $ref: '#/components/schemas/PaymentStatus'
 *         bookingStatus:
 *           $ref: '#/components/schemas/BookingStatus'
 *         paymentRef:
 *           type: string
 *           nullable: true
 *           example: "TXN-2026-06-01-001"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2026-06-01T10:30:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: "2026-06-01T10:30:00.000Z"
 *     PaginationMetadata:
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
 *           example: 25
 *         totalPages:
 *           type: integer
 *           example: 3
 *     PaginatedEventBookingResponse:
 *       type: object
 *       properties:
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EventBookingResponse'
 *         metadata:
 *           $ref: '#/components/schemas/PaginationMetadata'
 *
 * /api/v1/events/bookings:
 *   post:
 *     summary: Create a new event booking
 *     tags:
 *       - Event Bookings
 *     description: Creates a new booking for an event. Validates that the event has enough seats available and automatically increments the booked seats count.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventBookingCreateInput'
 *     responses:
 *       201:
 *         description: Event booking created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: Event booking created successfully
 *                 data:
 *                   $ref: '#/components/schemas/EventBookingResponse'
 *       400:
 *         description: Bad request - Invalid input or insufficient seats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                 message:
 *                   type: string
 *       404:
 *         description: Event or user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                 message:
 *                   type: string
 *   get:
 *     summary: List event bookings
 *     tags:
 *       - Event Bookings
 *     description: Retrieves a paginated list of event bookings. Can be filtered by event, hotel, payment status, and booking status.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: eventId
 *         in: query
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by event ID
 *       - name: hotelId
 *         in: query
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by hotel ID
 *       - name: paymentStatus
 *         in: query
 *         schema:
 *           $ref: '#/components/schemas/PaymentStatus'
 *         description: Filter by payment status
 *       - name: bookingStatus
 *         in: query
 *         schema:
 *           $ref: '#/components/schemas/BookingStatus'
 *         description: Filter by booking status
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number (starting from 1)
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: Event bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/PaginatedEventBookingResponse'
 *
 * /api/v1/events/bookings/me:
 *   get:
 *     summary: Get current user's event bookings
 *     tags:
 *       - Event Bookings
 *     description: Retrieves all event bookings for the authenticated user. Requires authentication.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *     responses:
 *       200:
 *         description: User's event bookings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/PaginatedEventBookingResponse'
 *       401:
 *         description: Unauthorized - User not authenticated
 *
 * /api/v1/events/bookings/{id}:
 *   get:
 *     summary: Get event booking by ID
 *     tags:
 *       - Event Bookings
 *     description: Retrieves details of a specific event booking.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Event booking retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/EventBookingResponse'
 *       404:
 *         description: Booking not found
 *
 * /api/v1/events/bookings/{id}/cancel:
 *   patch:
 *     summary: Cancel an event booking
 *     tags:
 *       - Event Bookings
 *     description: Cancels an event booking and releases the reserved seats. Sets payment status to REFUNDED.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *     responses:
 *       200:
 *         description: Event booking cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/EventBookingResponse'
 *       400:
 *         description: Bad request - Booking already cancelled
 *       404:
 *         description: Booking not found
 *
 * /api/v1/events/bookings/{id}/confirm:
 *   patch:
 *     summary: Confirm an event booking
 *     tags:
 *       - Event Bookings
 *     description: Confirms an event booking and sets payment status to PAID. Requires successful payment verification.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Booking ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 nullable: true
 *                 description: Payment reference or transaction ID
 *     responses:
 *       200:
 *         description: Event booking confirmed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/EventBookingResponse'
 *       400:
 *         description: Bad request - Booking already confirmed
 *       404:
 *         description: Booking not found
 */
