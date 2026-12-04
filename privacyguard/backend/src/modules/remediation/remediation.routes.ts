import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission, requireOrgScope } from '../../middleware/rbac';
import { asyncHandler } from '../../middleware/errorHandler';
import { Request, Response } from 'express';
import { RemediationTask } from '../../models/RemediationTask';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { z } from 'zod';
import { Notification } from '../../models/Notification';

const router = Router();
router.use(authenticate, requireOrgScope);

const createTaskSchema = z.object({
  assessmentId: z.string(),
  controlId: z.string(),
  findingId: z.string().optional(),
  title: z.string().min(1).max(500),
  description: z.string().min(1),
  steps: z.array(z.string()).default([]),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  assignedTo: z.string().optional(),
  department: z.string().optional(),
  startDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
  estimatedEffortHours: z.number().optional(),
});

const updateTaskSchema = createTaskSchema.partial().extend({
  status: z.enum(['todo', 'in_progress', 'review', 'done', 'blocked', 'cancelled']).optional(),
  closureEvidence: z.string().optional(),
});

router.get('/', requirePermission('tasks_view'), asyncHandler(async (req: Request, res: Response) => {
  const orgId = req.user?.orgId;
  const filter: Record<string, unknown> = { orgId };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
  if (req.query.assessmentId) filter.assessmentId = req.query.assessmentId;
  if (req.query.priority) filter.priority = req.query.priority;

  const tasks = await RemediationTask.find(filter).sort({ priority: -1, dueDate: 1 })
    .populate('assignedTo', 'firstName lastName email')
    .populate('createdBy', 'firstName lastName');

  successResponse(res, tasks);
}));

router.post('/', requirePermission('tasks_create'), asyncHandler(async (req: Request, res: Response) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) { errorResponse(res, 'Validation failed', 422, parsed.error.errors); return; }

  const orgId = req.user?.orgId;
  if (!orgId) { errorResponse(res, 'Organization required', 400); return; }

  const task = await RemediationTask.create({ ...parsed.data, orgId, createdBy: req.user!.userId });

  // Notify assigned user
  if (parsed.data.assignedTo) {
    await Notification.create({
      orgId,
      userId: parsed.data.assignedTo,
      type: 'task_assigned',
      title: 'New task assigned',
      message: `You have been assigned a remediation task: "${task.title}"`,
      relatedResourceType: 'task',
      relatedResourceId: task._id.toString(),
    });
  }

  await writeAuditLog({ orgId, userId: req.user?.userId, action: 'TASK_CREATED', resourceType: 'task', resourceId: task._id.toString() });
  successResponse(res, task, 'Task created', 201);
}));

router.get('/:taskId', requirePermission('tasks_view'), asyncHandler(async (req: Request, res: Response) => {
  const orgId = req.user?.orgId;
  const task = await RemediationTask.findOne({ _id: req.params.taskId, orgId })
    .populate('assignedTo', 'firstName lastName email')
    .populate('comments.userId', 'firstName lastName');
  if (!task) { errorResponse(res, 'Task not found', 404); return; }
  successResponse(res, task);
}));

router.put('/:taskId', requirePermission('tasks_update'), asyncHandler(async (req: Request, res: Response) => {
  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) { errorResponse(res, 'Validation failed', 422, parsed.error.errors); return; }

  const orgId = req.user?.orgId;

  // Prevent non-admins from signing off on tasks
  if (parsed.data.status === 'done' && !['super_admin', 'org_admin', 'compliance_manager', 'auditor'].includes(req.user!.role)) {
    errorResponse(res, 'Only reviewers can mark tasks as done', 403); return;
  }

  const updates: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.status === 'done') {
    updates.reviewerSignOff = req.user!.userId;
    updates.reviewedAt = new Date();
  }

  const task = await RemediationTask.findOneAndUpdate(
    { _id: req.params.taskId, orgId },
    { $set: updates },
    { new: true }
  );
  if (!task) { errorResponse(res, 'Task not found', 404); return; }

  await writeAuditLog({ orgId, userId: req.user?.userId, action: 'TASK_UPDATED', resourceType: 'task', resourceId: task._id.toString(), changes: { after: { status: task.status } } });
  successResponse(res, task, 'Task updated');
}));

router.post('/:taskId/comments', requirePermission('tasks_view'), asyncHandler(async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text || text.length < 1) { errorResponse(res, 'Comment text is required', 422); return; }

  const orgId = req.user?.orgId;
  const task = await RemediationTask.findOneAndUpdate(
    { _id: req.params.taskId, orgId },
    { $push: { comments: { userId: req.user!.userId, text, createdAt: new Date() } } },
    { new: true }
  ).populate('comments.userId', 'firstName lastName');
  if (!task) { errorResponse(res, 'Task not found', 404); return; }
  successResponse(res, task, 'Comment added');
}));

export { router as remediationRouter };
