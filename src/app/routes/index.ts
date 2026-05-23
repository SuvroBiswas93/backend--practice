import authRouter from '@modules/auth/auth.routes';
import eventRouter from '@modules/event/event.routes';
import galleryRouter from '@modules/gallery/gallery.routes';
import hotelRouter from '@modules/hotel/hotel.routes';
import roomRouter from '@modules/room/room.routes';
import templateRouter from '@modules/template/template.routes';
import express from 'express';
const router: express.Router = express.Router();

import restaurantRouter from '@modules/restaurant/restaurant.routes';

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
    {
        path: '/restaurants',
        route: restaurantRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
