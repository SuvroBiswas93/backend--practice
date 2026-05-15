import { env } from "@config/env.config.ts";
import app from "./app.ts";
import logger from "./app/config/winston.config.ts";

app.listen(env.PORT, () => {
    logger.info(`🚀 Server running on http://localhost:${process.env.PORT}`);
});
