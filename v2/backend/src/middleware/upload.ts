import multer from "multer";
import path from "path";
import fs from "fs";
import { AppError } from "./errors.js";
import { UPLOADS_DIR } from "../paths.js";

const uploadDir = UPLOADS_DIR;

// Auto-create uploads folder
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("BAD_REQUEST", "Only image files (JPEG, PNG, GIF, WEBP) are allowed", 400));
    }
  },
});

/** Organization signup proof: images or PDF (matches frontend accept list). */
export const uploadRegisterProof = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          "BAD_REQUEST",
          "Only image files (JPEG, PNG, GIF, WEBP) or PDF are allowed for proof documents",
          400,
        ),
      );
    }
  },
});

