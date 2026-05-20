// // API Structure (Minimal)
// // Core endpoints organized by domain:
// // 1 Availability
// //  POST /api/v1/availability/search — Search available rooms
// //  GET /api/v1/availability/calendar — Calendar view data
// //  GET /api/v1/availability/:roomTypeId — Daily availability for date range
// // 1 Reservations
// //  POST /api/v1/reservations — Create new reservation
// //  GET /api/v1/reservations/:id — Get reservation details
// //  GET /api/v1/reservations — List reservations (scoped + paginated)
// //  PATCH /api/v1/reservations/:id — Update reservation
// //  PATCH /api/v1/reservations/:id/cancel — Cancel reservation
// //  PATCH /api/v1/reservations/:id/check-in — Check-in guest
// //  PATCH /api/v1/reservations/:id/check-out — Check-out guest
// // 1 Payments
// //  POST /api/v1/payments/initiate — Start payment process
// //  POST /api/v1/payments/webhook/:provider — Gateway webhook handler
// //  GET /api/v1/payments/:id/status — Check payment status
// //  POST /api/v1/payments/:id/refund — Process refund
// // 1 Dashboard
// //  GET /api/v1/dashboard/reservations — Hotel reservation list
// //  GET /api/v1/dashboard/stats — Occupancy, revenue, arrival/departure stats
// //  GET /api/v1/dashboard/calendar — Room calendar data
// // 1 Admin
// //  GET /api/v1/admin/hotels — List all hotels (Super Admin)
// //  GET /api/v1/admin/hotels/:id/analytics — Hotel performance metrics
// //  PATCH /api/v1/admin/hotels/:id/status — Activate/suspend hotel


// import { Router } from "express";
// import { getAllReservations } from "./reservation.controller";
// // import { getAllReservations } from "./reservation.controller";

// const router: Router = Router()
// //  GET /api/v1/reservations — List reservations (scoped + paginated)
// router.get("/", getAllReservations);

// //  GET /api/v1/reservations/:id — Get reservation details
// router.get("/:id");

// //  POST /api/v1/reservations — Create new reservation
// router.post("/");

// //  PATCH /api/v1/reservations/:id — Update reservation
// router.patch("/:id");

// // DELETE /api/v1/reservations/:id - Delete reservation
// router.delete("/:id");


// export const reservationRoute = router
