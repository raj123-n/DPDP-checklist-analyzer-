import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import { Request, Response } from 'express';
import { RiskFinding } from '../../models/RiskFinding';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { z } from 'zod';

const router = Router();
router.use(authenticate, requireOrgScope);

const updateRiskSchema = z.object({
  likelihood: z.number().min(1).max(5).optional(),
  impactSeverity: z.number().min(1).max(5).optional(),
  existingControls: z.string().optional(),
  residualRisk: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  recommendedAction: z.string().optional(),
  ownerId: z.string().optional(),
  dueDate: z.coerce.date().optional(),
  status: z.enum(['open', 'in_progress', 'resolved', 'accepted', 'transferred']).optional(),
  reviewerNotes: z.string().optional(),
});

router.get('/', requirePermission('risks_view'), asyncHandler(async (req: Request, res: Response) => {
  const orgId = req.user?.orgId;
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { orgId };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.assessmentId) filter.assessmentId = req.query.assessmentId;
  if (req.query.inherentRisk) filter.inherentRisk = req.query.inherentRisk;

  const [risks, total] = await Promise.all([
    RiskFinding.find(filter).skip(skip).limit(limit).sort({ inherentRisk: -1, createdAt: -1 })
      .populate('ownerId', 'firstName lastName email'),
    RiskFinding.countDocuments(filter),
  ]);

  successResponse(res, risks, undefined, 200, { page, limit, total, totalPages: Math.ceil(total / limit) });
}));

router.get('/:findingId', requirePermission('risks_view'), asyncHandler(async (req: Request, res: Response) => {
  const orgId = req.user?.orgId;
  const risk = await RiskFinding.findOne({ _id: req.params.findingId, orgId })
    .populate('ownerId', 'firstName lastName email');
  if (!risk) { errorResponse(res, 'Risk finding not found', 404); return; }
  successResponse(res, risk);
}));

router.put('/:findingId', requirePermission('risks_manage'), asyncHandler(async (req: Request, res: Response) => {
  const parsed = updateRiskSchema.safeParse(req.body);
  if (!parsed.success) { errorResponse(res, 'Validation failed', 422, parsed.error.errors); return; }

  const orgId = req.user?.orgId;
  const risk = await RiskFinding.findOneAndUpdate(
    { _id: req.params.findingId, orgId },
    { $set: parsed.data },
    { new: true }
  );
  if (!risk) { errorResponse(res, 'Risk finding not found', 404); return; }

  await writeAuditLog({ orgId, userId: req.user?.userId, action: 'RISK_UPDATED', resourceType: 'risk_finding', resourceId: risk._id.toString() });
  successResponse(res, risk, 'Risk finding updated');
}));

export { router as risksRouter };
