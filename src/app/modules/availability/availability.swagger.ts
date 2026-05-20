/**
 * @swagger
 * tags:
 *   name: Availability
 *   description: Hotel Room Availability, Calendar, Blocking, and Dynamic Pricing Management APIs
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/search:
 *   post:
 *     summary: Search available rooms in a hotel
 *     description: Search all active rooms in a specific hotel that match requested guest capacity, rooms count, and date range. Calculates dynamic pricing and active promotional discounts.
 *     tags: [Availability]
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Unique UUID of the hotel
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - checkIn
 *               - checkOut
 *             properties:
 *               checkIn:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-05-20T14:00:00Z"
 *                 description: ISO format check-in date/time (must be today or in the future)
 *               checkOut:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-05-25T12:00:00Z"
 *                 description: ISO format check-out date/time (must be after check-in, stay <= 365 nights)
 *               adults:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 example: 2
 *                 description: Number of adult guests
 *               children:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *                 example: 1
 *                 description: Number of child guests
 *               rooms:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *                 default: 1
 *                 example: 1
 *                 description: Number of rooms requested
 *               promoCode:
 *                 type: string
 *                 example: "WELCOME20"
 *                 description: Optional coupon code to apply discounts
 *     responses:
 *       200:
 *         description: Success response listing available rooms with pricing breakdown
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
 *                   example: "Available rooms fetched successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       name:
 *                         type: string
 *                       pricePerNight:
 *                         type: number
 *                       maxGuests:
 *                         type: integer
 *                       bedType:
 *                         type: string
 *                       bedCount:
 *                         type: integer
 *                       photos:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             url:
 *                               type: string
 *                       pricing:
 *                         type: object
 *                         properties:
 *                           basePrice:
 *                             type: number
 *                           totalNights:
 *                             type: integer
 *                           nightsPriceBreakdown:
 *                             type: array
 *                             items:
 *                               type: object
 *                           cleaningFee:
 *                             type: number
 *                           serviceFee:
 *                             type: number
 *                           couponApplied:
 *                             type: string
 *                           discountAmount:
 *                             type: number
 *                           subtotal:
 *                             type: number
 *                           total:
 *                             type: number
 *       400:
 *         description: Validation error or illegal date range
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/calendar:
 *   get:
 *     summary: Get dashboard occupancy calendar for hotel staff
 *     description: Returns a daily occupancy grid representing booked, blocked, and available rooms for hotel managers and admin staff.
 *     tags: [Availability]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Unique UUID of the hotel
 *       - in: query
 *         name: year
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2020
 *           maximum: 2100
 *         example: 2026
 *         description: Calendar year
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         example: 5
 *         description: Calendar month (1-12)
 *       - in: query
 *         name: roomId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Optional room ID to filter calendar grid to a single room
 *     responses:
 *       200:
 *         description: Success calendar occupancy grid
 *       401:
 *         description: Unauthorized - missing token
 *       403:
 *         description: Forbidden - insufficient roles (Requires ADMIN, OWNER, or MANAGER)
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/{roomId}/daily:
 *   get:
 *     summary: Get per-day availability status for a single room
 *     description: Fetch status (available, blocked, booked) and custom prices day-by-day. Typically used for frontend date pickers.
 *     tags: [Availability]
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: checkIn
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-05-01"
 *       - in: query
 *         name: checkOut
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-05-31"
 *     responses:
 *       200:
 *         description: Detailed array of dates with room status and price
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/{roomId}/check:
 *   get:
 *     summary: Check boolean availability for specific dates
 *     description: Quick date check. Returns availability status along with an array of blocked dates and booked dates. Used in checkout.
 *     tags: [Availability]
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: checkIn
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: checkOut
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Quick availability check output
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     isAvailable:
 *                       type: boolean
 *                     totalNights:
 *                       type: integer
 *                     blockedDates:
 *                       type: array
 *                       items:
 *                         type: string
 *                     bookedDates:
 *                       type: array
 *                       items:
 *                         type: string
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/block:
 *   post:
 *     summary: Block specific dates for a room (Staff Only)
 *     description: Manually block dates to mark a room unavailable due to maintenance, stop-sell, or other staff reasons.
 *     tags: [Availability]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roomId
 *               - dates
 *             properties:
 *               roomId:
 *                 type: string
 *                 format: uuid
 *               dates:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: date
 *                 example: ["2026-06-01", "2026-06-02"]
 *                 description: Dates to block (cannot be past dates)
 *               reason:
 *                 type: string
 *                 example: "Room painting & AC maintenance"
 *               blockedBy:
 *                 type: string
 *                 description: Optional manager ID or system name (defaults to active user ID)
 *     responses:
 *       200:
 *         description: Dates blocked successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Staff access only
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/unblock:
 *   post:
 *     summary: Unblock previously blocked dates (Staff Only)
 *     description: Free manually blocked dates, setting them available again for guest booking.
 *     tags: [Availability]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roomId
 *               - dates
 *             properties:
 *               roomId:
 *                 type: string
 *                 format: uuid
 *               dates:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: date
 *                 example: ["2026-06-01"]
 *     responses:
 *       200:
 *         description: Dates unblocked successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/hotels/{hotelId}/availability/price:
 *   patch:
 *     summary: Set a dynamic price override for a specific date (Staff Only)
 *     description: Apply dynamic price logic on peak events, weekends, or specific dates by overriding a room's base price.
 *     tags: [Availability]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: hotelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - roomId
 *               - date
 *               - priceOverride
 *             properties:
 *               roomId:
 *                 type: string
 *                 format: uuid
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-31"
 *               priceOverride:
 *                 type: number
 *                 nullable: true
 *                 example: 250.00
 *                 description: Custom price per night (set to null to revert to base room price)
 *     responses:
 *       200:
 *         description: Price override updated successfully
 *       401:
 *         description: Unauthorized
 */
