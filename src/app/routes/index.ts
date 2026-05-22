import authRouter from '@modules/auth/auth.routes';
import availabilityRouter from '@modules/availability/availability.route';
import reservationRouter from '@modules/reservation/reservation.route';
import eventHallRouter from '@modules/event-hall/event-hall.routes';
import eventRouter from '@modules/event/event.routes';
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
        path: '/rooms',
        route: roomRouter,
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
        path: '/events',
        route: eventRouter,
    },
    {
        path: '/event-halls',
        route: eventHallRouter,
    },
    {
        path: '/templates',
        route: templateRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
