import fs from "fs";
import { createApp } from "./app.js";
import { initializeDatabase } from "./db/pool.js";
import { UPLOADS_DIR } from "./paths.js";
import { env } from "./utils/env.js";

async function startServer() {
  try {
    // Initialize database tables before starting
    await initializeDatabase();

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    const app = createApp();

    app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server (v2) running on port ${env.PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

