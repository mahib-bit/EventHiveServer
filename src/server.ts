import app from './app';
import { initDB } from './config/db';
import config from './config/env';

const startServer = async () => {
    try {
        await initDB();

        app.listen(config, () => {

            console.log(`Server running on port ${config.port}`);
        });
    } catch (error) {
        console.log("Server startup failed:", error)
        process.exit(1);
    }
}

startServer();