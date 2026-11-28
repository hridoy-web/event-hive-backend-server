import process from 'node:process'
import app from "./app.ts";
import { initDB, pool } from "./config/db.ts";
import { env } from "./config/env.ts";

// Start DB schema sync and HTTP server
const startServer = async (): Promise<void> => {
    try {
        await initDB()
        console.log('Database Connected and schema initialized');

        const server = app.listen(env.PORT, () => {
            console.log(`Server is running on port ${env.PORT}`);
        })

        // Close HTTP server and DB pool
        const shutdown = async (signal: string): Promise<void> => {
            console.log(`${signal} received shutting down gracefully`);

            server.close(async () => {
                await pool.end();
                process.exit(0);
            });
        };

        process.on('SIGINT', () => {
            void shutdown('SIGINT');
        });

        process.on('SIGTERM', () => {
            void shutdown('SIGTERM')
        })

    } catch (error) {
        console.log('Failed to start server:', error);
        process.exit(1);
    };
};

void startServer();