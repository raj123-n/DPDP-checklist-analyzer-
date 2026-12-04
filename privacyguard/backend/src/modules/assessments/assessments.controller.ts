import { Request, Response } from 'express';
import { Assessment } from '../../models/Assessment';
import { AssessmentResponse } from '../../models/AssessmentResponse';
import { ChecklistControl } from '../../models/ChecklistControl';
import { RiskFinding } from '../../models/RiskFinding';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const createAssessmentSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(['dpdp', 'ai_governance', 'combined']),
  scope: z.string().min(1).max(1000),
  businessUnits: z.array(z.string()).default([]),
  period: z.object({
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  }),
  description: z.string().max(2000).optional(),
});

const updateResponseSchema = z.object({
  status: z.enum(['yes', 'in_progress', 'no', 'na', 'needs_review']),
  comments: z.string().max(5000).default(''),
  naJustification: z.string().max(2000).optional(),
  riskRating: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  ownerId: z.string().optional(),
  department: z.string().max(200).optional(),
  targetDate: z.coerce.date().optional(),
});

export async function listAssessments(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '10', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { orgId };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.status) filter.status = req.query.status;

  const [assessments, total] = await Promise.all([
    Assessment.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 })
      .populate('createdBy', 'firstName lastName email'),
    Assessment.countDocuments(filter),
  ]);

  successResponse(res, assessments, undefined, 200, {
    page, limit, total, totalPages: Math.ceil(total / limit),
  });
}

export async function createAssessment(req: Request, res: Response): Promise<void> {
  const parsed = createAssessmentSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.orgId;
  if (!orgId) {
    errorResponse(res, 'Organization required', 400);
    return;
  }

  // Count total controls based on assessment type
  const typeFilter = parsed.data.type === 'combined'
    ? { $in: ['dpdp', 'ai_governance'] }
    : parsed.data.type;

  const totalControls = await ChecklistControl.countDocuments({
    type: typeFilter,
    isActive: true,
    $or: [{ orgId: null }, { orgId }],
  });

  const assessment = await Assessment.create({
    ...parsed.data,
    orgId,
    createdBy: req.user!.userId,
    totalControls,
    status: 'active',
  });

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'ASSESSMENT_CREATED',
    resourceType: 'assessment',
    resourceId: assessment._id.toString(),
    changes: { after: { name: assessment.name, type: assessment.type } },
  });

  successResponse(res, assessment, 'Assessment created', 201);
}

export async function getAssessment(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId })
    .populate('createdBy', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName email');

  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  // Compute live stats from responses
  const responseCounts = await AssessmentResponse.aggregate([
    { $match: { assessmentId: assessment._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts: Record<string, number> = {};
  for (const rc of responseCounts) {
    counts[rc._id] = rc.count;
  }

  successResponse(res, {
    ...assessment.toJSON(),
    responseSummary: {
      yes: counts['yes'] || 0,
      in_progress: counts['in_progress'] || 0,
      no: counts['no'] || 0,
      na: counts['na'] || 0,
      needs_review: counts['needs_review'] || 0,
      unanswered: assessment.totalControls - Object.values(counts).reduce((a, b) => a + b, 0),
    },
  });
}

export async function getDashboardStats(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  if (!orgId) {
    errorResponse(res, 'Organization required', 400);
    return;
  }

  // Get the latest active assessment for each type
  const [latestDpdp, latestAI] = await Promise.all([
    Assessment.findOne({ orgId, type: 'dpdp', status: { $in: ['active', 'completed'] } })
      .sort({ createdAt: -1 }),
    Assessment.findOne({ orgId, type: 'ai_governance', status: { $in: ['active', 'completed'] } })
      .sort({ createdAt: -1 }),
  ]);

  async function getStats(assessment: typeof latestDpdp) {
    if (!assessment) return null;

    const responses = await AssessmentResponse.find({ assessmentId: assessment._id });
    const total = assessment.totalControls;
    const yes = responses.filter(r => r.status === 'yes').length;
    const inProgress = responses.filter(r => r.status === 'in_progress').length;
    const no = responses.filter(r => r.status === 'no').length;
    const na = responses.filter(r => r.status === 'na' && r.approvalStatus === 'approved').length;
    const needsReview = responses.filter(r => r.status === 'needs_review').length;

    const applicableTotal = total - na;
    const weightedScore = applicableTotal > 0
      ? Math.round(((yes + inProgress * 0.5) / applicableTotal) * 100)
      : 0;

    // Original checklist score (simple yes count out of 28)
    const referenceCount = total <= 28 ? total : 28;
    const referenceYes = Math.min(yes, referenceCount);

    return {
      assessmentId: assessment._id,
      name: assessment.name,
      status: assessment.status,
      totalControls: total,
      implemented: yes,
      inProgress,
      notImplemented: no,
      approvedNA: na,
      needsReview,
      unanswered: total - responses.length,
      weightedScore,
      referenceScore: { yes: referenceYes, outOf: referenceCount },
    };
  }

  const [dpdpStats, aiStats] = await Promise.all([
    getStats(latestDpdp),
    getStats(latestAI),
  ]);

  // Risk summary
  const openRisks = await RiskFinding.countDocuments({ orgId, status: 'open' });
  const criticalRisks = await RiskFinding.countDocuments({ orgId, status: 'open', inherentRisk: 'critical' });
  const highRisks = await RiskFinding.countDocuments({ orgId, status: 'open', inherentRisk: 'high' });

  successResponse(res, {
    dpdp: dpdpStats,
    aiGovernance: aiStats,
    riskSummary: { open: openRisks, critical: criticalRisks, high: highRisks },
    lastUpdated: new Date(),
    disclaimer: 'This readiness score reflects assessment progress only. It is not a legal compliance certification.',
  });
}

export async function listResponses(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId });
  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  const filter: Record<string, unknown> = { assessmentId: assessment._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.controlType) filter.controlType = req.query.controlType;

  const responses = await AssessmentResponse.find(filter)
    .populate('ownerId', 'firstName lastName email')
    .populate('lastUpdatedBy', 'firstName lastName');

  successResponse(res, responses);
}

export async function getResponse(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId });
  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  const response = await AssessmentResponse.findOne({
    assessmentId: assessment._id,
    controlId: req.params.controlId,
  }).populate('ownerId', 'firstName lastName email')
    .populate('history.changedBy', 'firstName lastName');

  if (!response) {
    // Return a default empty response
    successResponse(res, {
      assessmentId: assessment._id,
      orgId,
      controlId: req.params.controlId,
      status: 'needs_review',
      comments: '',
      evidenceIds: [],
      approvalStatus: 'pending',
      history: [],
      exceptions: [],
    });
    return;
  }

  successResponse(res, response);
}

export async function updateResponse(req: Request, res: Response): Promise<void> {
  const parsed = updateResponseSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId });
  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  if (!['active', 'draft'].includes(assessment.status)) {
    errorResponse(res, 'Assessment is not in an editable state', 400, undefined, 'ASSESSMENT_LOCKED');
    return;
  }

  // Validate NA requires justification
  if (parsed.data.status === 'na' && !parsed.data.naJustification) {
    errorResponse(res, 'Justification is required when marking a control as Not Applicable', 422, undefined, 'NA_JUSTIFICATION_REQUIRED');
    return;
  }

  // Get control info
  const control = await ChecklistControl.findOne({
    controlId: req.params.controlId,
    $or: [{ orgId: null }, { orgId }],
  });
  if (!control) {
    errorResponse(res, 'Control not found', 404);
    return;
  }

  const existing = await AssessmentResponse.findOne({
    assessmentId: assessment._id,
    controlId: req.params.controlId,
  });

  const historyEntry = {
    changedBy: req.user!.userId,
    changedAt: new Date(),
    previousStatus: existing?.status,
    newStatus: parsed.data.status,
    comment: parsed.data.comments || '',
    action: 'RESPONSE_UPDATED',
  };

  const response = await AssessmentResponse.findOneAndUpdate(
    { assessmentId: assessment._id, controlId: req.params.controlId },
    {
      $set: {
        ...parsed.data,
        orgId,
        controlType: control.type,
        lastUpdatedBy: req.user!.userId,
        approvalStatus: 'pending', // Reset approval on any update
      },
      $push: { history: historyEntry },
    },
    { upsert: true, new: true }
  );

  // Auto-generate a risk finding if control is 'no' and doesn't already have one
  if (parsed.data.status === 'no') {
    const existingFinding = await RiskFinding.findOne({
      assessmentId: assessment._id,
      controlId: req.params.controlId,
      status: { $in: ['open', 'in_progress'] },
    });

    if (!existingFinding) {
      await RiskFinding.create({
        orgId,
        assessmentId: assessment._id,
        findingId: `FIND-${uuidv4().substring(0, 8).toUpperCase()}`,
        controlId: req.params.controlId,
        controlType: control.type,
        title: `Gap identified: ${control.title}`,
        description: control.riskIfMissing,
        businessImpact: control.riskIfMissing,
        likelihood: 3,
        impactSeverity: 3,
        inherentRisk: 'medium',
        existingControls: '',
        residualRisk: 'medium',
        recommendedAction: control.correctiveActions?.[0] || 'Implement the control as described in the checklist guidance.',
        status: 'open',
        isAutoGenerated: true,
      });
    }
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'RESPONSE_UPDATED',
    resourceType: 'assessment_response',
    resourceId: response._id.toString(),
    changes: { before: { status: historyEntry.previousStatus }, after: { status: parsed.data.status } },
  });

  successResponse(res, response, 'Response saved');
}

export async function submitAssessment(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOneAndUpdate(
    { _id: req.params.assessmentId, orgId, status: 'active' },
    {
      $set: {
        status: 'under_review',
        submittedBy: req.user!.userId,
        submittedAt: new Date(),
      },
    },
    { new: true }
  );

  if (!assessment) {
    errorResponse(res, 'Assessment not found or not in active state', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'ASSESSMENT_SUBMITTED',
    resourceType: 'assessment',
    resourceId: assessment._id.toString(),
  });

  successResponse(res, assessment, 'Assessment submitted for review');
}

export async function updateAssessmentStatus(req: Request, res: Response): Promise<void> {
  const { status } = req.body;
  const validStatuses = ['draft', 'active', 'under_review', 'completed', 'archived'];
  if (!validStatuses.includes(status)) {
    errorResponse(res, 'Invalid status', 422);
    return;
  }

  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOneAndUpdate(
    { _id: req.params.assessmentId, orgId },
    { $set: { status } },
    { new: true }
  );

  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'ASSESSMENT_STATUS_CHANGED',
    resourceType: 'assessment',
    resourceId: assessment._id.toString(),
    changes: { after: { status } },
  });

  successResponse(res, assessment, `Assessment status updated to ${status}`);
}

export async function approveResponse(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId });
  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  const response = await AssessmentResponse.findOneAndUpdate(
    { assessmentId: assessment._id, controlId: req.params.controlId },
    {
      $set: { approvalStatus: 'approved', reviewerComments: req.body.reviewerComments || '' },
      $push: {
        history: {
          changedBy: req.user!.userId,
          changedAt: new Date(),
          comment: req.body.reviewerComments || 'Response approved',
          action: 'APPROVED',
        },
      },
    },
    { new: true }
  );

  if (!response) {
    errorResponse(res, 'Response not found', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'RESPONSE_APPROVED',
    resourceType: 'assessment_response',
    resourceId: response._id.toString(),
  });

  successResponse(res, response, 'Response approved');
}

export async function rejectResponse(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId });
  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  const reviewerComments = req.body.reviewerComments;
  if (!reviewerComments) {
    errorResponse(res, 'Reviewer comments are required when rejecting a response', 422);
    return;
  }

  const response = await AssessmentResponse.findOneAndUpdate(
    { assessmentId: assessment._id, controlId: req.params.controlId },
    {
      $set: { approvalStatus: 'rejected', reviewerComments },
      $push: {
        history: {
          changedBy: req.user!.userId,
          changedAt: new Date(),
          comment: reviewerComments,
          action: 'REJECTED',
        },
      },
    },
    { new: true }
  );

  if (!response) {
    errorResponse(res, 'Response not found', 404);
    return;
  }

  await writeAuditLog({
    orgId,
    userId: req.user?.userId,
    action: 'RESPONSE_REJECTED',
    resourceType: 'assessment_response',
    resourceId: response._id.toString(),
  });

  successResponse(res, response, 'Response rejected');
}
