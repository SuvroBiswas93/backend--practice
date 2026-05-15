import authRouter from "@modules/auth/auth.routes.ts";
import userRouter from "@modules/user/user.routes.ts";
import express from "express";

const router: express.Router = express.Router();

const routes = [
    {
        path: "/auth",
        route: authRouter,
    },
    {
        path: "/user",
        route: userRouter,
    },
];

routes.forEach((route) => {
    router.use(route.path, route.route);
});

export default router;
