import authRouter from "@modules/auth/auth.routes";
import express from "express";

const router: express.Router = express.Router();

const routes = [
    {
        path: "/auth",
        route: authRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
