import reservationRouter from '@/app/modules/reservation/reservation.routes';
import authRouter from '@modules/auth/auth.routes';
import availabilityRouter from '@modules/availability/availability.route';
// import eventBookingRouter from '@modules/event-booking/event-booking.routes';
// import eventHallRouter from '@modules/event-hall/event-hall.routes';
import eventRouter from '@modules/event/event.routes';
import hotelRouter from '@modules/hotel/hotel.routes';
import rbacRouter from '@modules/rbac/rbac.route';
import restaurantRouter from '@modules/restaurant/restaurant.routes';
import roomRouter from '@modules/room/room.routes';
import templateRouter from '@modules/template/template.routes';
import express from 'express';

const router: express.Router = express.Router();

const routes = [
    {
        path: '/auth',
        route: authRouter,
    },
    {
        path: '/roles',
        route: rbacRouter,
    },
    {
        path: '/hotels',
        route: hotelRouter,
    },
    {
        path: '/rooms',
        route: roomRouter,
    },
    // {
    //     path: '/hotels',
    //     route: availabilityRouter,
    // },
    // {
    //     path: '/hotels',
    //     route: reservationRouter,
    // },
    {
        path: '/events',
        route: eventRouter,
    },
    {
        path: '/hotels/:hotelId/availability',
        route: availabilityRouter,
    },
    {
        path: '/hotels/:hotelId/reservations',
        route: reservationRouter,
    },
    // {
    //     path: '/event-bookings',
    //     route: eventBookingRouter,
    // },
    // {
    //     path: '/event-halls',
    //     route: eventHallRouter,
    // },
    // {
    //     path: '/galleries',
    //     route: galleryRouter,
    // },
    {
        path: '/templates',
        route: templateRouter,
    },
    {
        path: '/restaurants',
        route: restaurantRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
