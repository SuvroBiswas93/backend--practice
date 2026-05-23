import { env } from '@config/env.config';
import logger from '@config/winston.config';
import { prisma } from '@lib/prisma';
import { Server } from 'http';
import app from './app';

let server: Server;
const PORT = env.PORT || 3000;

process.on('uncaughtException', (err) => {
    logger.error('💥 UNCAUGHT EXCEPTION! Shutting down immediately...', {
        name: err.name,
        message: err.message,
        stack: err.stack,
    });
    process.exit(1);
});

const handleGracefulShutdown = async (signal: string, err?: Error) => {
    if (err) {
        logger.error(`💥 ${signal} detected! Reason:`, { name: err.name, message: err.message });
    } else {
        logger.info(`👋 ${signal} received. Shutting down gracefully...`);
    }

    if (server) {
        server.close(async () => {
            logger.info('🛑 HTTP server closed.');

            try {
                await prisma.$disconnect();
                logger.info('💾 PostgreSQL connection closed via Prisma.');
            } catch (dbError) {
                logger.error('Error while disconnecting Prisma:', dbError);
            }

            logger.info('💥 Process terminated! Bye.');
            process.exit(signal === 'SIGTERM' || signal === 'SIGINT' ? 0 : 1);
        });
    } else {
        process.exit(1);
    }
};

const startServer = async () => {
    try {
        await prisma.$connect();
        logger.info('🔌 Connected to PostgreSQL successfully.');

        server = app.listen(PORT, () => {
            logger.info(`🚀 Server running on http://localhost:${PORT}`);
        });

        process.on('unhandledRejection', (err: Error) => {
            handleGracefulShutdown('unhandledRejection', err);
        });

        process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
    } catch (error) {
        logger.error('❌ Server failed to start:', error);
        process.exit(1);
    }
};

startServer();
