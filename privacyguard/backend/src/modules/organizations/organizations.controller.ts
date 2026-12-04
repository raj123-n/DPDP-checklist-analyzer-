import { Request, Response } from 'express';
import { Organization } from '../../models/Organization';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { createOrganizationSchema, updateOrganizationSchema } from './organizations.validators';

export async function listOrganizations(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const [organizations, total] = await Promise.all([
    Organization.find().skip(skip).limit(limit).sort({ createdAt: -1 }).select('-__v'),
    Organization.countDocuments(),
  ]);

  successResponse(res, organizations, undefined, 200, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

export async function createOrganization(req: Request, res: Response): Promise<void> {
  const parsed = createOrganizationSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const org = await Organization.create({
    ...parsed.data,
    createdBy: req.user!.userId,
  });

  await writeAuditLog({
    orgId: org._id.toString(),
    userId: req.user?.userId,
    userEmail: req.user?.email,
    action: 'ORGANIZATION_CREATED',
    resourceType: 'organization',
    resourceId: org._id.toString(),
    changes: { after: { name: org.name, industry: org.industry } },
  });

  successResponse(res, org, 'Organization created successfully', 201);
}

export async function getOrganization(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.role === 'super_admin' ? req.params.orgId : req.user?.orgId;

  const org = await Organization.findById(orgId);
  if (!org) {
    errorResponse(res, 'Organization not found', 404);
    return;
  }

  successResponse(res, org);
}

export async function updateOrganization(req: Request, res: Response): Promise<void> {
  const parsed = updateOrganizationSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.role === 'super_admin' ? req.params.orgId : req.user?.orgId;

  const org = await Organization.findByIdAndUpdate(
    orgId,
    { $set: parsed.data },
    { new: true, runValidators: true }
  );

  if (!org) {
    errorResponse(res, 'Organization not found', 404);
    return;
  }

  await writeAuditLog({
    orgId: org._id.toString(),
    userId: req.user?.userId,
    action: 'ORGANIZATION_UPDATED',
    resourceType: 'organization',
    resourceId: org._id.toString(),
  });

  successResponse(res, org, 'Organization updated successfully');
}

export async function completeOnboarding(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.role === 'super_admin' ? req.params.orgId : req.user?.orgId;

  const org = await Organization.findByIdAndUpdate(
    orgId,
    { $set: { isOnboardingComplete: true } },
    { new: true }
  );

  if (!org) {
    errorResponse(res, 'Organization not found', 404);
    return;
  }

  await writeAuditLog({
    orgId: org._id.toString(),
    userId: req.user?.userId,
    action: 'ONBOARDING_COMPLETED',
    resourceType: 'organization',
    resourceId: org._id.toString(),
  });

  successResponse(res, org, 'Onboarding completed');
}

export async function uploadLogo(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    errorResponse(res, 'No logo file uploaded', 400);
    return;
  }

  const orgId = req.user?.role === 'super_admin' ? req.params.orgId : req.user?.orgId;
  const logoPath = `/uploads/logos/${req.file.filename}`;

  await Organization.findByIdAndUpdate(orgId, { logo: logoPath });

  successResponse(res, { logoUrl: logoPath }, 'Logo uploaded successfully');
}
