import availabilityRouter from '@modules/availability/route';
// import  reservationRouter  from '@modules/reservation/reservation.route';
import authRouter from '@modules/auth/auth.routes';
import eventRouter from '@modules/event/event.routes';
import galleryRouter from '@modules/gallery/gallery.routes';
import hotelRouter from '@modules/hotel/hotel.routes';
import roomRouter from '@modules/room/room.routes';
import templateRouter from '@modules/template/template.routes';
import reservationRouter from '@modules/reservation/route';
import express from 'express';
const router: express.Router = express.Router();

const routes = [
    {
        path: '/auth',
        route: authRouter,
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
        path: '/hotels',
        route: availabilityRouter,
    },
    {
        path: '/hotels',
        route: reservationRouter,
    },
    {
        path: '/events',
        route: eventRouter,
    },
    {
        path: '/galleries',
        route: galleryRouter,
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
