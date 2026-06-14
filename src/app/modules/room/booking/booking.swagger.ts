/**
 * @swagger
 * tags:
 *   - name: Booking
 *     description: Guest-facing room reservation (public, no auth)
 */

// ─── POST /rooms/reserve ────────────────────────────────────────────────────

/**
 * @swagger
 * /rooms/reserve:
 *   post:
 *     summary: Create a guest reservation and hold the room
 *     description: |
 *       Public endpoint. Creates a guest (or reuses existing by email),
 *       holds the room by inserting RoomAvailability BOOKED rows, and
 *       returns a reservationId + paymentId. The guest then calls
 *       POST /payments/init/:paymentId to get the SSLCommerz gateway URL.
 *     tags: [Booking]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [hotelId, roomId, checkIn, checkOut, guest, guestCount, pricePerNight, currency]
 *             properties:
 *               hotelId:
 *                 type: string
 *                 format: uuid
 *               roomId:
 *                 type: string
 *                 format: uuid
 *               checkIn:
 *                 type: string
 *                 format: date
 *                 example: "2026-07-01"
 *               checkOut:
 *                 type: string
 *                 format: date
 *                 example: "2026-07-05"
 *               guest:
 *                 type: object
 *                 required: [firstName, lastName, email, phone]
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   email:
 *                     type: string
 *                     format: email
 *                   phone:
 *                     type: string
 *                   nationality:
 *                     type: string
 *                   passportNumber:
 *                     type: string
 *               guestCount:
 *                 type: integer
 *                 minimum: 1
 *               specialRequests:
 *                 type: string
 *               pricePerNight:
 *                 type: number
 *                 minimum: 0
 *               currency:
 *                 type: string
 *                 example: "BDT"
 *     responses:
 *       201:
 *         description: Reservation created, payment pending
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationCreatedResponse'
 *       400:
 *         description: Validation error or room not in hotel
 *       404:
 *         description: Room not found
 *       409:
 *         description: Room not available (conflict)
 */

// ─── POST /rooms/reserve/:id/init ────────────────────────────────────────────

/**
 * @swagger
 * /rooms/reserve/{id}/init:
 *   post:
 *     summary: Get the SSLCommerz gateway URL for a reservation
 *     description: |
 *       Public endpoint. Returns the payment gateway URL so the guest can
 *       complete payment. The reservation must be in PENDING status.
 *     tags: [Booking]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Gateway URL generated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InitGatewayResponse'
 *       400:
 *         description: Reservation is not pending
 *       404:
 *         description: Reservation not found
 */

// ─── DELETE /rooms/reserve/:id ───────────────────────────────────────────────

/**
 * @swagger
 * /rooms/reserve/{id}:
 *   delete:
 *     summary: Cancel a pending reservation and release the room
 *     description: |
 *       Public endpoint. Releases the held RoomAvailability rows, deletes
 *       the payment record, soft-deletes the reservation, and removes the
 *       guest if they have no other active reservations.
 *     tags: [Booking]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Reservation cancelled
 *       404:
 *         description: Reservation not found
 *       409:
 *         description: Reservation is no longer pending
 */

// ─── Component schemas ──────────────────────────────────────────────────────

/**
 * @swagger
 * components:
 *   schemas:
 *     ReservationCreatedResponse:
 *       type: object
 *       properties:
 *         reservationId:
 *           type: string
 *           format: uuid
 *         paymentId:
 *           type: string
 *           format: uuid
 *     InitGatewayResponse:
 *       type: object
 *       properties:
 *         url:
 *           type: string
 *           description: SSLCommerz gateway URL to redirect the guest
 */
