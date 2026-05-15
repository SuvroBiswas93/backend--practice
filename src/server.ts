import { env } from "process";
import winston from "winston";
import winstonDailyRotateFile from "winston-daily-rotate-file";
import app from "./app.ts";

winston.add(
    new winstonDailyRotateFile({
        filename: "application-%DATE%.log",
        datePattern: "YYYY-MM-DD",
        zippedArchive: true,
        maxSize: "20m",
        maxFiles: "14d",
    }),
);

app.listen(env.PORT, () => {
    winston.info(`Server running on http://localhost:${process.env.PORT}`);
});
