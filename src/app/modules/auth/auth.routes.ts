import type { NextFunction, Request, Response, Router } from "express";
import express from "express";

const router: Router = express.Router();

router.get("/", (req: Request, res: Response, next: NextFunction) => {});

export default router;
