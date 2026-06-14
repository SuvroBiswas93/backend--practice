/**
 * @swagger
 * tags:
 *   - name: Room Status
 *     description: Admin view of every room with per-day availability status
 *   - name: Public Rooms
 *     description: Public, unauthenticated guest-facing room availability
 */

// ─── Admin: GET /rooms/status (merged from room-unit/room-status.swagger) ────

/**
 * @swagger
 * /rooms/status:
 *   get:
 *     summary: List every room in the hotel with its per-day status for a date range
 *     description: |
 *       Returns every room of the given hotel (identified by `hotelId` in the
 *       query) with one entry per night in `[from, to]` (inclusive on both ends).
 *       Each night has a status of `AVAILABLE`, `BOOKED`, `BLOCKED`, or `MAINTENANCE`,
 *       plus the optional `reason` set when the block was inserted. Useful for a
 *       hotel dashboard calendar / status board.
 *     tags: [Room Status]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: from
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-07-01"
 *       - in: query
 *         name: to
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-07-05"
 *     responses:
 *       200:
 *         description: List of rooms with per-day status
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RoomWithStatus'
 *       400:
 *         description: Validation error (bad hotelId, bad date format, to < from)
 *       401:
 *         description: Authentication required
 */

// ─── Public: GET /rooms/available (merged from availability/public-availability.swagger) ────

/**
 * @swagger
 * /rooms/available:
 *   get:
 *     summary: List rooms of an ACTIVE hotel that are available for a date range (public)
 *     description: |
 *       Public endpoint — no authentication required. Scoped to hotels with
 *       `status = ACTIVE`. Returns the room-level detail of every room that is
 *       free for the full night range `[from, to]` (inclusive on both ends).
 *       Rooms with any `RoomAvailability` row of status `BOOKED`, `BLOCKED`, or
 *       `MAINTENANCE` for any night in the range are hard-filtered out of the response.
 *     tags: [Public Rooms]
 *     parameters:
 *       - in: query
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: "11111111-1111-4111-8111-111111111111"
 *       - in: query
 *         name: from
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-07-01"
 *       - in: query
 *         name: to
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-07-05"
 *     responses:
 *       200:
 *         description: List of available rooms
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/PublicAvailableRoom'
 *       400:
 *         description: Validation error (missing/invalid hotelId, bad date format, to < from)
 *       404:
 *         description: Hotel not found or not active
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     RoomWithStatus:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         number:
 *           type: string
 *           example: "101"
 *         floor:
 *           type: integer
 *           example: 1
 *         roomType:
 *           type: object
 *           properties:
 *             id:    { type: string, format: uuid }
 *             name:  { type: string, example: "Deluxe" }
 *             slug:  { type: string, example: "deluxe" }
 *         days:
 *           type: array
 *           description: One entry per night in [from, to] (inclusive)
 *           items:
 *             $ref: '#/components/schemas/RoomDayStatus'
 *     RoomDayStatus:
 *       type: object
 *       properties:
 *         date:
 *           type: string
 *           format: date
 *           example: "2026-07-01"
 *         status:
 *           type: string
 *           enum: [AVAILABLE, BOOKED, BLOCKED, MAINTENANCE]
 *         reason:
 *           type: string
 *           nullable: true
 *           example: "AC maintenance"
 *     PublicAvailableRoom:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         number:
 *           type: string
 *           example: "101"
 *         floor:
 *           type: integer
 *           example: 1
 *         hotel:
 *           type: object
 *           properties:
 *             id:    { type: string, format: uuid }
 *             name:  { type: string, example: "Grand Azul" }
 *             slug:  { type: string, example: "grand-azul" }
 *         roomType:
 *           type: object
 *           properties:
 *             id:    { type: string, format: uuid }
 *             name:  { type: string, example: "Deluxe" }
 *             slug:  { type: string, example: "deluxe" }
 *             pax:   { type: integer, example: 3 }
 */
