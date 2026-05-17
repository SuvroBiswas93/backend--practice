import authRouter from "@modules/auth/auth.routes";
import roomRouter from "@modules/room/room.routes";
import express from "express";
const router: express.Router = express.Router();

const routes = [
    {
        path: "/auth",
        route: authRouter,
    },
    {
        path: "/rooms",
        route: roomRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
