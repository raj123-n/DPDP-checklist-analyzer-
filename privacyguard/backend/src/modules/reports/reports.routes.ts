import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import { Request, Response } from 'express';
import { successResponse, errorResponse } from '../../utils/response';
import { Assessment } from '../../models/Assessment';
import { AssessmentResponse } from '../../models/AssessmentResponse';
import { ChecklistControl } from '../../models/ChecklistControl';
import { RiskFinding } from '../../models/RiskFinding';
import { RemediationTask } from '../../models/RemediationTask';
import { Evidence } from '../../models/Evidence';

const router = Router();
router.use(authenticate, requireOrgScope, requirePermission('reports_generate'));

router.get('/generate/:assessmentId', asyncHandler(async (req: Request, res: Response) => {
  const orgId = req.user?.orgId;
  const { type = 'executive' } = req.query;

  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, orgId })
    .populate('createdBy', 'firstName lastName');

  if (!assessment) {
    errorResponse(res, 'Assessment not found', 404);
    return;
  }

  const [responses, risks, tasks, evidenceCount] = await Promise.all([
    AssessmentResponse.find({ assessmentId: assessment._id }).lean(),
    RiskFinding.find({ assessmentId: assessment._id }).lean(),
    RemediationTask.find({ assessmentId: assessment._id }).lean(),
    Evidence.countDocuments({ assessmentId: assessment._id, isActive: true }),
  ]);

  // Get all controls
  const controlIds = responses.map(r => r.controlId);
  const controls = await ChecklistControl.find({
    controlId: { $in: controlIds },
    $or: [{ orgId: null }, { orgId }],
  }).lean();
  const controlMap = new Map(controls.map(c => [c.controlId, c]));

  // Compute stats
  const total = assessment.totalControls;
  const yes = responses.filter(r => r.status === 'yes').length;
  const inProgress = responses.filter(r => r.status === 'in_progress').length;
  const no = responses.filter(r => r.status === 'no').length;
  const na = responses.filter(r => r.status === 'na' && r.approvalStatus === 'approved').length;
  const needsReview = responses.filter(r => r.status === 'needs_review').length;
  const unanswered = total - responses.length;

  const applicableTotal = total - na;
  const weightedScore = applicableTotal > 0
    ? Math.round(((yes + inProgress * 0.5) / applicableTotal) * 100)
    : 0;

  const criticalRisks = risks.filter(r => r.inherentRisk === 'critical' && r.status === 'open').length;
  const highRisks = risks.filter(r => r.inherentRisk === 'high' && r.status === 'open').length;
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;

  // Category breakdown
  const categoryStats: Record<string, { yes: number; inProgress: number; no: number; na: number; total: number }> = {};
  for (const response of responses) {
    const control = controlMap.get(response.controlId);
    if (!control) continue;
    const cat = control.categoryName;
    if (!categoryStats[cat]) {
      categoryStats[cat] = { yes: 0, inProgress: 0, no: 0, na: 0, total: 0 };
    }
    categoryStats[cat].total++;
    if (response.status === 'yes') categoryStats[cat].yes++;
    else if (response.status === 'in_progress') categoryStats[cat].inProgress++;
    else if (response.status === 'no') categoryStats[cat].no++;
    else if (response.status === 'na') categoryStats[cat].na++;
  }

  const reportData = {
    reportType: type,
    generatedAt: new Date(),
    generatedBy: req.user?.email,
    assessment: {
      id: assessment._id,
      name: assessment.name,
      type: assessment.type,
      scope: assessment.scope,
      period: assessment.period,
      status: assessment.status,
    },
    scoring: {
      totalControls: total,
      implemented: yes,
      inProgress,
      notImplemented: no,
      approvedNA: na,
      needsReview,
      unanswered,
      weightedReadinessScore: weightedScore,
      referenceScore: { yes, outOf: Math.min(total, 28) },
      formula: 'Weighted Score = (Implemented + In-Progress×0.5) / (Total − Approved N/A) × 100',
      disclaimer: 'This score reflects assessment progress. It is not a legal compliance certification or guarantee.',
    },
    categoryBreakdown: Object.entries(categoryStats).map(([name, stats]) => ({
      category: name,
      ...stats,
      score: stats.total > 0 ? Math.round(((stats.yes + stats.inProgress * 0.5) / stats.total) * 100) : 0,
    })),
    riskSummary: {
      total: risks.length,
      open: risks.filter(r => r.status === 'open').length,
      critical: criticalRisks,
      high: highRisks,
    },
    remediationSummary: {
      total: tasks.length,
      overdue: overdueTasks,
      done: tasks.filter(t => t.status === 'done').length,
    },
    evidenceCount,
    findings: type === 'detailed'
      ? responses.filter(r => r.status === 'no').map(r => ({
          controlId: r.controlId,
          title: controlMap.get(r.controlId)?.title,
          riskIfMissing: controlMap.get(r.controlId)?.riskIfMissing,
          correctiveActions: controlMap.get(r.controlId)?.correctiveActions,
        }))
      : undefined,
    limitations: [
      'This report is generated from self-reported assessment data.',
      'Responses have not been independently verified unless explicitly marked as auditor-reviewed.',
      'This report does not constitute a legal compliance certification.',
      'Organizations should obtain qualified legal advice to determine their specific obligations under the DPDP Act.',
    ],
  };

  successResponse(res, reportData);
}));

export { router as reportsRouter };
