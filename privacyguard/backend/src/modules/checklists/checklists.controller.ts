import { Request, Response } from 'express';
import { ChecklistControl } from '../../models/ChecklistControl';
import { successResponse, errorResponse } from '../../utils/response';
import { z } from 'zod';

const typeGuard = (type: unknown): type is 'dpdp' | 'ai_governance' => {
  return typeof type === 'string' && (type === 'dpdp' || type === 'ai_governance');
};

export async function listControls(req: Request, res: Response): Promise<void> {
  const { type } = req.params;
  if (!typeGuard(type)) {
    errorResponse(res, 'Invalid checklist type. Must be "dpdp" or "ai_governance"', 400);
    return;
  }

  const orgId = req.user?.orgId;

  // Fetch reference controls + org-specific custom controls
  const controls = await ChecklistControl.find({
    type,
    isActive: true,
    $or: [{ orgId: null }, { orgId: orgId || null }],
  }).sort({ categoryNumber: 1, itemNumber: 1 });

  successResponse(res, controls);
}

export async function getControlsByCategory(req: Request, res: Response): Promise<void> {
  const { type } = req.params;
  if (!typeGuard(type)) {
    errorResponse(res, 'Invalid checklist type', 400);
    return;
  }

  const orgId = req.user?.orgId;

  const controls = await ChecklistControl.find({
    type,
    isActive: true,
    $or: [{ orgId: null }, { orgId: orgId || null }],
  }).sort({ categoryNumber: 1, itemNumber: 1 });

  // Group by category
  const categories = controls.reduce<Record<number, { name: string; controls: typeof controls }>>((acc, ctrl) => {
    if (!acc[ctrl.categoryNumber]) {
      acc[ctrl.categoryNumber] = { name: ctrl.categoryName, controls: [] };
    }
    acc[ctrl.categoryNumber].controls.push(ctrl);
    return acc;
  }, {});

  const result = Object.entries(categories).map(([num, cat]) => ({
    categoryNumber: parseInt(num),
    categoryName: cat.name,
    controls: cat.controls,
    totalControls: cat.controls.length,
  }));

  successResponse(res, result);
}

export async function getControl(req: Request, res: Response): Promise<void> {
  const { type, controlId } = req.params;
  if (!typeGuard(type)) {
    errorResponse(res, 'Invalid checklist type', 400);
    return;
  }

  const orgId = req.user?.orgId;

  const control = await ChecklistControl.findOne({
    type,
    controlId,
    isActive: true,
    $or: [{ orgId: null }, { orgId: orgId || null }],
  });

  if (!control) {
    errorResponse(res, 'Control not found', 404);
    return;
  }

  successResponse(res, control);
}

const customControlSchema = z.object({
  controlId: z.string().min(1).max(20),
  categoryNumber: z.number().int().min(1).max(20),
  categoryName: z.string().min(1).max(200),
  itemNumber: z.string().min(1).max(20),
  title: z.string().min(1).max(500),
  explanation: z.string().min(1),
  whyItMatters: z.string().min(1),
  legalBasis: z.string().min(1),
  applicability: z.enum(['applicable', 'conditional', 'not_applicable', 'needs_legal_review']).default('applicable'),
  realWorldExample: z.string().min(1),
  implementationSteps: z.array(z.string()).default([]),
  evidenceExpected: z.array(z.string()).default([]),
  suggestedDepartment: z.string().min(1),
  suggestedOwner: z.string().min(1),
  difficulty: z.enum(['low', 'medium', 'high']),
  riskIfMissing: z.string().min(1),
  completionCriteria: z.string().min(1),
  reviewFrequency: z.string().min(1),
  parentControlId: z.string().optional(),
  weight: z.number().min(0).max(10).default(1),
});

export async function createCustomControl(req: Request, res: Response): Promise<void> {
  const { type } = req.params;
  if (!typeGuard(type)) {
    errorResponse(res, 'Invalid checklist type', 400);
    return;
  }

  const orgId = req.user?.orgId;
  if (!orgId) {
    errorResponse(res, 'Organization context required', 400);
    return;
  }

  const parsed = customControlSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  // Check for duplicate controlId in org scope
  const exists = await ChecklistControl.findOne({ type, controlId: parsed.data.controlId, orgId });
  if (exists) {
    errorResponse(res, 'A control with this ID already exists for your organization', 409);
    return;
  }

  const control = await ChecklistControl.create({
    ...parsed.data,
    type,
    orgId,
    isCustom: true,
    correctiveActions: [],
    industryNotes: [],
    technicalControls: [],
    suggestedPolicies: [],
    legalRefs: [],
  });

  successResponse(res, control, 'Custom control created', 201);
}

export async function updateControl(req: Request, res: Response): Promise<void> {
  const { type, controlId } = req.params;
  if (!typeGuard(type)) {
    errorResponse(res, 'Invalid checklist type', 400);
    return;
  }

  const orgId = req.user?.orgId;

  // Only allow updating custom (org-specific) controls, not the 56 reference controls
  const control = await ChecklistControl.findOne({ type, controlId, orgId, isCustom: true });
  if (!control) {
    errorResponse(res, 'Custom control not found or you cannot edit reference controls', 404);
    return;
  }

  const parsed = customControlSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  Object.assign(control, parsed.data);
  await control.save();

  successResponse(res, control, 'Control updated');
}
