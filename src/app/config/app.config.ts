import cors from "cors";
import express from "express";
import helmet from "helmet";

export function defineConfig(app: express.Application) {
    app.use(helmet());
    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
}
