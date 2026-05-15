import dotenv from "dotenv";
import express from "express";
import { globalErrorHandler, notFoundHandler } from "./app/middleware/error.middleware.ts";
dotenv.config();

const app: express.Application = express();

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
