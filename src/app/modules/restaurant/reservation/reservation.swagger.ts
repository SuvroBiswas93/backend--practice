/** @swagger
 * tags:
 *   - name: Reservations
 *     description: Table reservation management
 *
 * components:
 *   schemas:
 *     ReservationStatus:
 *       type: string
 *       enum: [PENDING, CONFIRMED, CANCELLED, SEATED, NO_SHOW]
 *       example: PENDING
 *
 *     Reservation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         customerName:
 *           type: string
 *           example: John Doe
 *         phone:
 *           type: string
 *           example: '+8801700000000'
 *         reservationTime:
 *           type: string
 *           format: date-time
 *           example: '2026-06-10T19:00:00Z'
 *         guestCount:
 *           type: integer
 *           example: 4
 *         status:
 *           $ref: '#/components/schemas/ReservationStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     CreateReservationInput:
 *       type: object
 *       required: [customerName, phone, reservationTime, guestCount]
 *       properties:
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         customerName:
 *           type: string
 *           minLength: 2
 *           example: John Doe
 *         phone:
 *           type: string
 *           minLength: 5
 *           example: '+8801700000000'
 *         reservationTime:
 *           type: string
 *           format: date-time
 *           example: '2026-06-10T19:00:00Z'
 *         guestCount:
 *           type: integer
 *           minimum: 1
 *           example: 4
 *
 *     UpdateReservationInput:
 *       type: object
 *       properties:
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *         customerName:
 *           type: string
 *           minLength: 2
 *         phone:
 *           type: string
 *           minLength: 5
 *         reservationTime:
 *           type: string
 *           format: date-time
 *         guestCount:
 *           type: integer
 *           minimum: 1
 *         status:
 *           $ref: '#/components/schemas/ReservationStatus'
 *
 *     ReservationSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Reservation'
 *
 *     ReservationListSuccessResponse:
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
 *             $ref: '#/components/schemas/Reservation'
 *
 *     ReservationErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Something went wrong
 */

/** @swagger
 * /restaurants/reservations:
 *   post:
 *     tags: [Reservations]
 *     summary: Create a reservation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReservationInput'
 *     responses:
 *       '201':
 *         description: Reservation created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationErrorResponse'
 *
 *   get:
 *     tags: [Reservations]
 *     summary: Get all reservations
 *     responses:
 *       '200':
 *         description: Reservations fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationListSuccessResponse'
 *
 * /restaurants/reservations/{id}:
 *   parameters:
 *     - name: id
 *       in: path
 *       required: true
 *       schema:
 *         type: string
 *         format: uuid
 *       description: Reservation UUID
 *
 *   get:
 *     tags: [Reservations]
 *     summary: Get a reservation by ID
 *     responses:
 *       '200':
 *         description: Reservation fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationSuccessResponse'
 *       '404':
 *         description: Reservation not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationErrorResponse'
 *
 *   patch:
 *     tags: [Reservations]
 *     summary: Update a reservation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateReservationInput'
 *     responses:
 *       '200':
 *         description: Reservation updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationSuccessResponse'
 *       '400':
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationErrorResponse'
 *       '404':
 *         description: Reservation not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationErrorResponse'
 *
 *   delete:
 *     tags: [Reservations]
 *     summary: Delete a reservation
 *     responses:
 *       '200':
 *         description: Reservation deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationSuccessResponse'
 *       '404':
 *         description: Reservation not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ReservationErrorResponse'
 */

export const reservationSwagger = {};
