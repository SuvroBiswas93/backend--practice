/** @swagger
 * tags:
 *   name: Room Bookings
 *   description: Room booking management APIs
 *
 * components:
 *   schemas:
 *     RoomBookingCreateInput:
 *       type: object
 *       required:
 *         - guestId
 *         - roomId
 *         - guestCount
 *         - subtotal
 *         - totalPrice
 *         - paymentType
 *       properties:
 *         guestId:
 *           type: string
 *           format: uuid
 *         roomId:
 *           type: string
 *           format: uuid
 *         guestCount:
 *           type: integer
 *           minimum: 1
 *         specialRequests:
 *           type: string
 *         subtotal:
 *           type: number
 *         totalPrice:
 *           type: number
 *         paymentType:
 *           type: string
 *     RoomBookingResponse:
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
 *         guestCount:
 *           type: integer
 *         specialRequests:
 *           type: string
 *         subtotal:
 *           type: string
 *         totalPrice:
 *           type: string
 *         status:
 *           type: string
 *         paymentType:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     RoomBookingUpdateInput:
 *       type: object
 *       properties:
 *         paymentStatus:
 *           type: string
 *           enum: [PENDING, PAID, FAILED, REFUNDED, PARTIALLY_PAID]
 *         bookingStatus:
 *           type: string
 *           enum: [PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW, REFUNDED]
 *         paymentRef:
 *           type: string
 *           nullable: true
 *     PaginatedRoomBookingResponse:
 *       type: object
 *       properties:
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RoomBookingResponse'
 *         metadata:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *             limit:
 *               type: integer
 *             total:
 *               type: integer
 *             totalPages:
 *               type: integer
 *
 * /rooms/bookings:
 *   post:
 *     summary: Create a new room booking
 *     tags: [Room Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RoomBookingCreateInput'
 *     responses:
 *       201:
 *         description: Room booking created successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Guest or room not found
 *   get:
 *     summary: List room bookings
 *     tags: [Room Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: query
 *         schema:
 *           type: string
 *           format: uuid
 *       - name: bookingStatus
 *         in: query
 *         schema:
 *           type: string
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
 *         description: Room bookings retrieved successfully
 *
 * /rooms/bookings/{id}:
 *   get:
 *     summary: Get room booking by ID
 *     tags: [Room Bookings]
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
 *         description: Room booking retrieved successfully
 *       404:
 *         description: Booking not found
 *   patch:
 *     summary: Update room booking payment status
 *     tags: [Room Bookings]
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
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RoomBookingUpdateInput'
 *     responses:
 *       200:
 *         description: Room booking updated successfully
 *       404:
 *         description: Booking not found
 *
 * /rooms/bookings/{id}/cancel:
 *   patch:
 *     summary: Cancel a room booking
 *     tags: [Room Bookings]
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
 *         description: Room booking cancelled successfully
 *       400:
 *         description: Booking already cancelled
 *       404:
 *         description: Booking not found
 *
 * /rooms/bookings/{id}/confirm:
 *   patch:
 *     summary: Confirm a room booking
 *     tags: [Room Bookings]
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
 *         description: Room booking confirmed successfully
 *       400:
 *         description: Booking already confirmed
 *       404:
 *         description: Booking not found
 */

export const roomBookingSwagger = {};
