import type { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { env } from "./env.config";

const logDir = path.resolve(process.cwd(), "logger");
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
const isProduction = env.NODE_ENV === "production";

const logger = winston.createLogger({
    level: isProduction ? "info" : "debug",
    format: winston.format.combine(
        winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        winston.format.errors({ stack: true }),
        winston.format.printf(({ timestamp, level, message, ...meta }: any) => {
            const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : "";
            return `${timestamp} [${level.toUpperCase()}]: ${message} ${metaStr}`;
        }),
    ),
    defaultMeta: { service: "hotel-builder-backend" },
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(({ timestamp, level, message }: any) => `- ${timestamp} [${level}]: ${message}`),
            ),
        }),
        new DailyRotateFile({
            filename: path.join(logDir, "application-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            zippedArchive: true,
            maxSize: "1m",
            maxFiles: "3h",
            level: isProduction ? "info" : "debug",
        }),
        // new DailyRotateFile({
        //     filename: path.join(logDir, "warnings-%DATE%.log"),
        //     datePattern: "YYYY-MM-DD",
        //     zippedArchive: true,
        //     maxSize: "1m",
        //     maxFiles: "14d",
        //     level: "warn",
        //     format: winston.format.combine(
        //         winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        //         winston.format((info) => (info.level === "warn" ? info : false))(),
        //         winston.format.printf(({ timestamp, level, message, ...meta }) => {
        //             const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : "";
        //             return `${timestamp} [${level.toUpperCase()}]: ${message} ${metaStr}`;
        //         }),
        //     ),
        // }),
    ],

    exceptionHandlers: [
        new DailyRotateFile({
            filename: path.join(logDir, "exceptions-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            zippedArchive: true,
            maxSize: "1m",
            maxFiles: "1h",
        }),
    ],

    rejectionHandlers: [
        new DailyRotateFile({
            filename: path.join(logDir, "rejections-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            zippedArchive: true,
            maxSize: "1m",
            maxFiles: "3h",
        }),
    ],
});

export const httpLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - start;
        const level = res.statusCode >= 400 ? "warn" : "info";

        logger.log(level, `${req.method} ${req.originalUrl}`, {
            statusCode: res.statusCode,
            durationMs: `${duration}ms`,
            ip: req.ip || req.socket.remoteAddress,
            userAgent: req.get("User-Agent") || "Unknown",
            referer: req.get("Referer") || undefined,
        });
    });

    next();
};

export default logger;
