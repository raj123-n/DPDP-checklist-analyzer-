import { Request, Response } from 'express';
import { User } from '../../models/User';
import { authService } from '../auth/auth.service';
import { successResponse, errorResponse } from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { registerUserSchema } from '../auth/auth.validators';
import { z } from 'zod';
import crypto from 'crypto';

const updateUserSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  role: z.enum(['org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer']).optional(),
  department: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
});

export async function listUsers(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.role === 'super_admin' && req.query.orgId
    ? req.query.orgId as string
    : req.user?.orgId;

  if (!orgId) {
    errorResponse(res, 'Organization context required', 400);
    return;
  }

  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '20', 10);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { orgId };
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filter),
  ]);

  successResponse(res, users, undefined, 200, {
    page, limit, total, totalPages: Math.ceil(total / limit),
  });
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const parsed = registerUserSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.role === 'super_admin' && req.body.orgId
    ? req.body.orgId
    : req.user?.orgId;

  if (!orgId) {
    errorResponse(res, 'Organization context required', 400);
    return;
  }

  const exists = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (exists) {
    errorResponse(res, 'Email already in use', 409, undefined, 'EMAIL_EXISTS');
    return;
  }

  const passwordHash = await authService.hashPassword(parsed.data.password);
  const user = await User.create({
    ...parsed.data,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    orgId,
  });

  await writeAuditLog({
    orgId: orgId,
    userId: req.user?.userId,
    userEmail: req.user?.email,
    action: 'USER_CREATED',
    resourceType: 'user',
    resourceId: user._id.toString(),
    changes: { after: { email: user.email, role: user.role } },
  });

  successResponse(res, user, 'User created successfully', 201);
}

export async function getUser(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const user = await User.findOne({
    _id: req.params.userId,
    ...(req.user?.role !== 'super_admin' ? { orgId } : {}),
  });

  if (!user) {
    errorResponse(res, 'User not found', 404);
    return;
  }

  successResponse(res, user);
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const orgId = req.user?.orgId;
  const user = await User.findOneAndUpdate(
    { _id: req.params.userId, ...(req.user?.role !== 'super_admin' ? { orgId } : {}) },
    { $set: parsed.data },
    { new: true }
  );

  if (!user) {
    errorResponse(res, 'User not found', 404);
    return;
  }

  await writeAuditLog({
    orgId: orgId || undefined,
    userId: req.user?.userId,
    action: 'USER_UPDATED',
    resourceType: 'user',
    resourceId: user._id.toString(),
  });

  successResponse(res, user, 'User updated successfully');
}

export async function deactivateUser(req: Request, res: Response): Promise<void> {
  // Prevent self-deactivation
  if (req.params.userId === req.user?.userId) {
    errorResponse(res, 'Cannot deactivate your own account', 400);
    return;
  }

  const orgId = req.user?.orgId;
  const user = await User.findOneAndUpdate(
    { _id: req.params.userId, ...(req.user?.role !== 'super_admin' ? { orgId } : {}) },
    { $set: { isActive: false } },
    { new: true }
  );

  if (!user) {
    errorResponse(res, 'User not found', 404);
    return;
  }

  await writeAuditLog({
    orgId: orgId || undefined,
    userId: req.user?.userId,
    action: 'USER_DEACTIVATED',
    resourceType: 'user',
    resourceId: user._id.toString(),
  });

  successResponse(res, null, 'User deactivated');
}

export async function resetUserPassword(req: Request, res: Response): Promise<void> {
  const orgId = req.user?.orgId;
  const user = await User.findOne({
    _id: req.params.userId,
    ...(req.user?.role !== 'super_admin' ? { orgId } : {}),
  }).select('+passwordHash');

  if (!user) {
    errorResponse(res, 'User not found', 404);
    return;
  }

  // Generate temporary password
  const tempPassword = crypto.randomBytes(8).toString('hex') + 'A1!';
  user.passwordHash = await authService.hashPassword(tempPassword);
  user.passwordChangedAt = undefined;
  await user.save();

  await writeAuditLog({
    orgId: orgId || undefined,
    userId: req.user?.userId,
    action: 'PASSWORD_RESET',
    resourceType: 'user',
    resourceId: user._id.toString(),
  });

  // In production, this would be emailed to the user
  successResponse(res, { tempPassword }, 'Password reset. Please share securely with the user.');
}
