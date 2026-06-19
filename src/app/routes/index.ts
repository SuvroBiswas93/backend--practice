import reservationRouter from '@/app/modules/reservation/route';
import authRouter from '@modules/auth/auth.routes';
import eventRouter from '@modules/event/event.routes';
import hotelRouter from '@modules/hotel/hotel.routes';
import rbacRouter from '@modules/rbac/rbac.routes';
import restaurantRouter from '@modules/restaurant/restaurant.routes';
import roomRouter from '@modules/room/room.routes';
import templateRouter from '@modules/template/template.routes';
import paymentRouter from '@modules/payment/payment.routes.js';
import facilityRouter from '@modules/facility/facility.routes.js';
import guestRouter from '@modules/guest/guest.routes.js';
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
    {
        path: '/reservations',
        route: reservationRouter,
    },
    {
        path: '/events',
        route: eventRouter,
    },
    {
        path: '/templates',
        route: templateRouter,
    },
    {
        path: '/payments',
        route: paymentRouter,
    },
    {
        path: '/restaurants',
        route: restaurantRouter,
    },
    {
        path: '/facilities',
        route: facilityRouter,
    },
    {
        path: '/guests',
        route: guestRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
