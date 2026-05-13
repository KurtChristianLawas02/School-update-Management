import path from "path";
import { fileURLToPath } from "url";

/**
 * v2/backend/uploads — same folder multer writes to, whether code runs from src/ (tsx) or dist/.
 */
const thisFileDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.join(thisFileDir, "..");
export const UPLOADS_DIR = path.join(backendRoot, "uploads");
