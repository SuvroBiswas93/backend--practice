import reservationRouter from '@/app/modules/reservation/reservation.routes';
import authRouter from '@modules/auth/auth.routes';
import availabilityRouter from '@modules/availability/availability.route';
import eventRouter from '@modules/event/event.routes';
import hotelRouter from '@modules/hotel/hotel.routes';
import rbacRouter from '@modules/rbac/rbac.route';
import restaurantRouter from '@modules/restaurant/restaurant.routes';
import roomRouter from '@modules/room/room.routes';
import templateRouter from '@modules/template/template.routes';
import paymentRouter from '@modules/payment/payment.routes.js';
import facilityRouter from '@modules/facility/facility.routes.js';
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
        route: facilityRouter ,
    }
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
