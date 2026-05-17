import type { NextFunction, Request, Response, Router } from "express";
import express from "express";
import { env } from "@config/env.config";
import { handleTemplateUpload } from "./template.controller";
import { upload } from "@config/multer.config";


const router: Router = express.Router();
// get all templates
router.get("/", (req: Request, res: Response, next: NextFunction) => {res.json({ anon_key: env.SUPABASE_ANON_KEY })});

// get single template
router.get("/:id", (req: Request, res: Response, next: NextFunction) => {});

// create new template
router.post("/", upload.single("template_file"), handleTemplateUpload);



export default router;



