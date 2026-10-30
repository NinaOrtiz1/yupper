import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { env } from '../config/env';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth } from '../middleware/auth';
import { logActivity } from '../lib/audit';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_BYTES, files: 1 },
});

interface ImageType {
  extension: 'png' | 'jpg' | 'webp';
  mime: string;
}

function detectImage(buffer: Buffer): ImageType | null {
  if (
    buffer.length > 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { extension: 'png', mime: 'image/png' };
  }
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buffer.length > 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', mime: 'image/webp' };
  }
  return null;
}

router.post(
  '/image',
  requireAuth,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError(400, 'Selecciona una imagen.', 'NO_FILE');
    const type = detectImage(req.file.buffer);
    if (!type) {
      throw new AppError(400, 'Formato no permitido. Usa JPG, PNG o WebP.', 'INVALID_FILE_TYPE');
    }

    await fs.mkdir(env.uploadDir, { recursive: true });
    const filename = `${crypto.randomUUID()}.${type.extension}`;
    const destination = path.join(env.uploadDir, filename);
    await fs.writeFile(destination, req.file.buffer, { mode: 0o640 });

    await logActivity({
      actorId: req.user!.id,
      action: 'UPLOAD_IMAGE',
      entity: 'Upload',
      entityId: filename,
      meta: { bytes: req.file.size, mime: type.mime },
      ip: req.ip,
    });

    res.status(201).json({ url: `/uploads/${filename}` });
  }),
);

export default router;
