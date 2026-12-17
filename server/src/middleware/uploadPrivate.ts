import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

if (!fs.existsSync(env.privateUploadDir)) {
  fs.mkdirSync(env.privateUploadDir, { recursive: true });
}

const allowed = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.privateUploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '';
    const safe = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safe);
  },
});

export const uploadPrivate = multer({
  storage,
  limits: { fileSize: env.maxPrivateUploadMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowed.has(file.mimetype)) {
      return cb(new AppError('Only PDF, DOC, DOCX, JPEG, PNG, and WebP files are allowed', 400));
    }
    cb(null, true);
  },
});
