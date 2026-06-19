/** @swagger
 * tags:
 *   name: Restaurant Reservations
 *   description: Dining table reservation management APIs
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *     ReservationStatus:
 *       type: string
 *       enum:
 *         - PENDING
 *         - CONFIRMED
 *         - CANCELLED
 *         - SEATED
 *         - NO_SHOW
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
 *           example: "+8801700000000"
 *         reservationTime:
 *           type: string
 *           format: date-time
 *           example: "2026-06-10T19:00:00.000Z"
 *         guestCount:
 *           type: integer
 *           example: 4
 *         status:
 *           $ref: '#/components/schemas/ReservationStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateReservationInput:
 *       type: object
 *       required:
 *         - customerName
 *         - phone
 *         - reservationTime
 *         - guestCount
 *       properties:
 *         tableId:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           example: 11111111-1111-4111-8111-111111111111
 *         customerName:
 *           type: string
 *           minLength: 2
 *           example: John Doe
 *         phone:
 *           type: string
 *           minLength: 5
 *           example: "+8801700000000"
 *         reservationTime:
 *           type: string
 *           format: date-time
 *           example: "2026-06-10T19:00:00.000Z"
 *         guestCount:
 *           type: integer
 *           minimum: 1
 *           example: 4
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
 *     ReservationSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Reservation'
 *     ReservationListSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Reservation'
 *     ReservationDeleteSuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *     ReservationErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 */

/** @swagger
 * /restaurants/reservations:
 *   post:
 *     summary: Create a reservation
 *     tags: [Restaurant Reservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateReservationInput'
 *     responses:
 *       201:
 *         description: Reservation created successfully
 *       400:
 *         description: Invalid reservation data
 *   get:
 *     summary: List all reservations
 *     tags: [Restaurant Reservations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reservations fetched successfully
 */

/** @swagger
 * /restaurants/reservations/{id}:
 *   get:
 *     summary: Get reservation by id
 *     tags: [Restaurant Reservations]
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
 *         description: Reservation fetched successfully
 *       404:
 *         description: Reservation not found
 *   patch:
 *     summary: Update a reservation
 *     tags: [Restaurant Reservations]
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
 *             $ref: '#/components/schemas/UpdateReservationInput'
 *     responses:
 *       200:
 *         description: Reservation updated successfully
 *       400:
 *         description: Invalid update data
 *       404:
 *         description: Reservation not found
 *   delete:
 *     summary: Delete a reservation
 *     tags: [Restaurant Reservations]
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
 *         description: Reservation deleted successfully
 *       404:
 *         description: Reservation not found
 */

export const reservationSwagger = {};
