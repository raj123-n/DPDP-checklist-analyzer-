import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Evidence } from '../../models/Evidence';
import { AssessmentResponse } from '../../models/AssessmentResponse';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { z } from 'zod';

const uploadMetaSchema = z.object({
  description: z.string().min(1).max(2000),
  documentType: z.string().min(1).max(100),
  assessmentId: z.string().optional(),
  controlId: z.string().optional(),
  responseId: z.string().optional(),
  expiryDate: z.coerce.date().optional(),
  tags: z.preprocess(val => {
    if (typeof val === 'string') try { return JSON.parse(val); } catch { return []; }
    return val;
  }, z.array(z.string()).default([])),
  isMetadataOnly: z.preprocess(val => val === 'true' || val === true, z.boolean().default(false)),
  metadataRef: z.string().optional(),
});

export async function listEvidence(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { orgId, isActive: true };
  if (req.query.assessmentId) filter.assessmentId = req.query.assessmentId;
  if (req.query.controlId) filter.controlId = req.query.controlId;
  if (req.query.reviewStatus) filter.reviewStatus = req.query.reviewStatus;

  const [evidence, total] = await Promise.all([
    Evidence.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 })
      .populate('ownerId', 'firstName lastName email'),
    Evidence.countDocuments(filter),
  ]);

  successResponse(res, evidence, undefined, 200, {
    page, limit, total, totalPages: Math.ceil(total / limit),
  });
}

export async function uploadEvidence(req: Request, res: Response): Promise<void> {
  const parsed = uploadMetaSchema.safeParse(req.body);
  if (!parsed.success) {
    // Clean up uploaded file on validation error
    if (req.file) fs.unlinkSync(req.file.path);
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.orgId;
  if (!orgId) {
    if (req.file) fs.unlinkSync(req.file.path);
    errorResponse(res, 'Organization required', 400);
    return;
  }

  // Handle metadata-only (no file required)
  if (parsed.data.isMetadataOnly) {
    const evidence = await Evidence.create({
      orgId,
      ...parsed.data,
      ownerId: req.user!.userId,
      filename: 'metadata-only',
      originalName: 'metadata-only',
      mimeType: 'application/octet-stream',
      size: 0,
      storagePath: 'metadata-only',
      version: 1,
      versionHistory: [],
    });

    successResponse(res, evidence, 'Metadata-only evidence record created', 201);
    return;
  }

  if (!req.file) {
    errorResponse(res, 'File is required when not metadata-only', 400);
    return;
  }

  const evidence = await Evidence.create({
    orgId,
    ...parsed.data,
    ownerId: req.user!.userId,
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    storagePath: req.file.path,
    version: 1,
    versionHistory: [{
      version: 1,
      filename: req.file.filename,
      storagePath: req.file.path,
      uploadedBy: req.user!.userId,
      uploadedAt: new Date(),
      size: req.file.size,
    }],
  });

  // Link evidence to response if responseId provided
  if (parsed.data.responseId) {
    await AssessmentResponse.findByIdAndUpdate(
      parsed.data.responseId,
      { $addToSet: { evidenceIds: evidence._id } }
    );
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'EVIDENCE_UPLOADED',
    resourceType: 'evidence',
    resourceId: evidence._id.toString(),
    changes: { after: { originalName: evidence.originalName, documentType: evidence.documentType } },
  });

  successResponse(res, evidence, 'Evidence uploaded', 201);
}

export async function getEvidence(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const evidence = await Evidence.findOne({ _id: req.params.evidenceId, orgId, isActive: true })
    .populate('ownerId', 'firstName lastName email')
    .populate('reviewerId', 'firstName lastName email');

  if (!evidence) {
    errorResponse(res, 'Evidence not found', 404);
    return;
  }

  successResponse(res, evidence);
}

export async function downloadEvidence(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;

  // Fetch with storagePath (normally excluded from toJSON)
  const evidence = await Evidence.findOne({ _id: req.params.evidenceId, orgId, isActive: true })
    .select('+storagePath');

  if (!evidence) {
    errorResponse(res, 'Evidence not found', 404);
    return;
  }

  if (evidence.isMetadataOnly) {
    errorResponse(res, 'This is a metadata-only record with no file attachment', 400);
    return;
  }

  // Retrieve storagePath directly from the document (not from toJSON)
  const storagePath = (evidence as unknown as { _doc: { storagePath: string } })._doc?.storagePath
    || (evidence as unknown as { storagePath: string }).storagePath;

  if (!storagePath || !fs.existsSync(storagePath)) {
    errorResponse(res, 'File not found on storage', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'EVIDENCE_DOWNLOADED',
    resourceType: 'evidence',
    resourceId: evidence._id.toString(),
  });

  res.download(storagePath, evidence.originalName);
}

export async function reviewEvidence(req: Request, res: Response): Promise<void> {
  const { reviewStatus, reviewNotes } = req.body;
  if (!['approved', 'rejected'].includes(reviewStatus)) {
    errorResponse(res, 'reviewStatus must be "approved" or "rejected"', 422);
    return;
  }

  const orgId = req.user?.orgId;
  const evidence = await Evidence.findOneAndUpdate(
    { _id: req.params.evidenceId, orgId, isActive: true },
    {
      $set: {
        reviewStatus,
        reviewNotes: reviewNotes || '',
        reviewDate: new Date(),
        reviewerId: req.user!.userId,
      },
    },
    { new: true }
  );

  if (!evidence) {
    errorResponse(res, 'Evidence not found', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: reviewStatus === 'approved' ? 'EVIDENCE_APPROVED' : 'EVIDENCE_REJECTED',
    resourceType: 'evidence',
    resourceId: evidence._id.toString(),
  });

  successResponse(res, evidence, `Evidence ${reviewStatus}`);
}

export async function deleteEvidence(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const evidence = await Evidence.findOneAndUpdate(
    { _id: req.params.evidenceId, orgId, ownerId: req.user!.userId },
    { $set: { isActive: false } },
    { new: true }
  );

  if (!evidence) {
    errorResponse(res, 'Evidence not found or insufficient permissions', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'EVIDENCE_DELETED',
    resourceType: 'evidence',
    resourceId: evidence._id.toString(),
  });

  successResponse(res, null, 'Evidence deleted');
}
