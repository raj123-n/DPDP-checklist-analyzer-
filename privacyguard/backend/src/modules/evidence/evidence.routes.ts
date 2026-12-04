import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import {
  listEvidence,
  uploadEvidence,
  getEvidence,
  downloadEvidence,
  reviewEvidence,
  deleteEvidence,
} from './evidence.controller';
import multer from 'multer';
import path from 'path';
import { config } from '../../config';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

const uploadDir = path.join(config.upload.dir, 'evidence');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (err) {
      cb(err as Error, uploadDir);
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `ev-${uuidv4()}${ext}`);
  },
});

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'image/jpeg',
  'image/png',
  'image/webp',
];

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSizeMB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, ALLOWED_MIME_TYPES.includes(file.mimetype));
  },
});

const router = Router();
router.use(authenticate, requireOrgScope);

router.get('/', requirePermission('evidence_download'), asyncHandler(listEvidence));
router.post('/upload', requirePermission('evidence_upload'), upload.single('file'), asyncHandler(uploadEvidence));
router.get('/:evidenceId', requirePermission('evidence_download'), asyncHandler(getEvidence));
router.get('/:evidenceId/download', requirePermission('evidence_download'), asyncHandler(downloadEvidence));
router.post('/:evidenceId/review', requirePermission('evidence_review'), asyncHandler(reviewEvidence));
router.delete('/:evidenceId', requirePermission('evidence_upload'), asyncHandler(deleteEvidence));

export { router as evidenceRouter };
