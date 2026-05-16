import { env } from "@config/env.config";
import app from "./app";
import logger from "./app/config/winston.config";

app.listen(env.PORT, () => {
    logger.info(`🚀 Server running on http://localhost:${process.env.PORT}`);
});
