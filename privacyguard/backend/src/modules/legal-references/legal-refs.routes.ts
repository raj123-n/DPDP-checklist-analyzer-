import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import { Request, Response } from 'express';
import { LegalReference } from '../../models/LegalReference';
import { successResponse, errorResponse } from '../../utils/response';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const createRefSchema = z.object({
  title: z.string().min(1).max(500),
  shortTitle: z.string().max(100).optional(),
  sourceUrl: z.string().url().optional(),
  documentType: z.enum(['act', 'rules', 'notification', 'guidance', 'circular', 'framework', 'standard', 'other']),
  publicationDate: z.coerce.date().optional(),
  effectiveDate: z.coerce.date().optional(),
  status: z.enum(['enacted', 'notified', 'in_force', 'proposed', 'guidance', 'recommended_practice']),
  provisions: z.array(z.string()).default([]),
  relatedControlIds: z.array(z.string()).default([]),
  jurisdiction: z.enum(['india', 'international', 'global']).default('india'),
  framework: z.string().optional(),
  notes: z.string().optional(),
});

router.get('/', requirePermission('legal_refs_view'), asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { isActive: true };
  if (req.query.documentType) filter.documentType = req.query.documentType;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.jurisdiction) filter.jurisdiction = req.query.jurisdiction;
  if (req.query.controlId) filter.relatedControlIds = req.query.controlId;

  const refs = await LegalReference.find(filter).sort({ publicationDate: -1 });

  // Flag stale references (not verified in 90 days)
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const result = refs.map(ref => ({
    ...ref.toJSON(),
    isStale: !ref.lastVerifiedDate || ref.lastVerifiedDate < ninetyDaysAgo,
  }));

  successResponse(res, result);
}));

router.get('/:refId', requirePermission('legal_refs_view'), asyncHandler(async (req: Request, res: Response) => {
  const ref = await LegalReference.findOne({ _id: req.params.refId, isActive: true });
  if (!ref) { errorResponse(res, 'Legal reference not found', 404); return; }
  successResponse(res, ref);
}));

router.post('/', requirePermission('legal_refs_manage'), asyncHandler(async (req: Request, res: Response) => {
  const parsed = createRefSchema.safeParse(req.body);
  if (!parsed.success) { errorResponse(res, 'Validation failed', 422, parsed.error.errors); return; }

  const ref = await LegalReference.create({ ...parsed.data, lastVerifiedDate: new Date(), verifiedBy: req.user!.userId });
  successResponse(res, ref, 'Legal reference created', 201);
}));

router.put('/:refId', requirePermission('legal_refs_manage'), asyncHandler(async (req: Request, res: Response) => {
  const parsed = createRefSchema.partial().safeParse(req.body);
  if (!parsed.success) { errorResponse(res, 'Validation failed', 422, parsed.error.errors); return; }

  const ref = await LegalReference.findByIdAndUpdate(
    req.params.refId,
    { $set: { ...parsed.data, lastVerifiedDate: new Date(), verifiedBy: req.user!.userId } },
    { new: true }
  );
  if (!ref) { errorResponse(res, 'Legal reference not found', 404); return; }
  successResponse(res, ref, 'Legal reference updated');
}));

export { router as legalRefsRouter };
