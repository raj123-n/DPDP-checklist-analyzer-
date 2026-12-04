import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../models/User';
import { errorResponse } from '../utils/response';

/**
 * Role hierarchy — higher index = more permissive (not used for inheritance here,
 * but useful for understanding order).
 */
const ROLE_HIERARCHY: UserRole[] = [
  'executive_viewer',
  'department_owner',
  'auditor',
  'compliance_manager',
  'org_admin',
  'super_admin',
];

/**
 * Permission matrix per action.
 * Each key is a logical "permission" string; each value is the set of roles that possess it.
 */
export const PERMISSIONS: Record<string, UserRole[]> = {
  // Platform administration
  platform_manage: ['super_admin'],

  // Organization management
  org_manage: ['super_admin', 'org_admin'],
  org_view: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer'],

  // User management
  users_manage: ['super_admin', 'org_admin'],
  users_view: ['super_admin', 'org_admin', 'compliance_manager'],

  // Assessments
  assessments_create: ['super_admin', 'org_admin', 'compliance_manager'],
  assessments_view: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer'],
  assessments_manage: ['super_admin', 'org_admin', 'compliance_manager'],

  // Checklist responses — dept owners can only update their assigned controls
  responses_answer: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner'],
  responses_review: ['super_admin', 'org_admin', 'compliance_manager', 'auditor'],
  responses_approve: ['super_admin', 'org_admin', 'compliance_manager', 'auditor'],

  // Evidence
  evidence_upload: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner'],
  evidence_review: ['super_admin', 'org_admin', 'compliance_manager', 'auditor'],
  evidence_download: ['super_admin', 'org_admin', 'compliance_manager', 'auditor', 'department_owner'],

  // Risk register
  risks_manage: ['super_admin', 'org_admin', 'compliance_manager'],
  risks_view: ['super_admin', 'org_admin', 'compliance_manager', 'auditor', 'executive_viewer'],

  // Remediation
  tasks_create: ['super_admin', 'org_admin', 'compliance_manager'],
  tasks_update: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner'],
  tasks_view: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer'],

  // Reports
  reports_generate: ['super_admin', 'org_admin', 'compliance_manager', 'auditor', 'executive_viewer'],
  reports_export: ['super_admin', 'org_admin', 'compliance_manager', 'auditor', 'executive_viewer'],

  // Legal references
  legal_refs_manage: ['super_admin', 'org_admin', 'compliance_manager'],
  legal_refs_view: ['super_admin', 'org_admin', 'compliance_manager', 'auditor', 'department_owner', 'executive_viewer'],

  // Audit logs
  audit_logs_view: ['super_admin', 'org_admin'],

  // Notifications
  notifications_view: ['super_admin', 'org_admin', 'compliance_manager', 'department_owner', 'auditor', 'executive_viewer'],

  // Checklist templates admin
  checklists_admin: ['super_admin', 'org_admin', 'compliance_manager'],
};

/**
 * Middleware factory: require user to have at least one of the given permissions.
 */
export function requirePermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role as UserRole | undefined;

    if (!userRole) {
      errorResponse(res, 'Unauthorized', 401, undefined, 'UNAUTHENTICATED');
      return;
    }

    const hasPermission = permissions.some((permission) => {
      const allowedRoles = PERMISSIONS[permission];
      return allowedRoles && allowedRoles.includes(userRole);
    });

    if (!hasPermission) {
      errorResponse(
        res,
        'You do not have permission to perform this action',
        403,
        { requiredPermissions: permissions, yourRole: userRole },
        'FORBIDDEN'
      );
      return;
    }

    next();
  };
}

/**
 * Middleware factory: require user to have one of the given roles.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userRole = req.user?.role as UserRole | undefined;

    if (!userRole || !roles.includes(userRole)) {
      errorResponse(
        res,
        'Insufficient role privileges',
        403,
        { requiredRoles: roles, yourRole: userRole },
        'FORBIDDEN'
      );
      return;
    }

    next();
  };
}

/**
 * Ensure the request is scoped to the correct organization.
 * The orgId MUST come from the JWT, never from request params alone.
 */
export function requireOrgScope(req: Request, res: Response, next: NextFunction): void {
  const userRole = req.user?.role as UserRole;
  const userOrgId = req.user?.orgId;

  if (userRole === 'super_admin') {
    // Super admin can access any org; orgId from params is used for filtering
    next();
    return;
  }

  if (!userOrgId) {
    errorResponse(res, 'No organization associated with this account', 403, undefined, 'NO_ORG');
    return;
  }

  // For non-super-admins, if a resource orgId is specified in params/body, verify it matches JWT
  const paramOrgId = req.params.orgId || req.body?.orgId;
  if (paramOrgId && paramOrgId !== userOrgId) {
    errorResponse(res, 'Cross-organization access denied', 403, undefined, 'CROSS_ORG_DENIED');
    return;
  }

  next();
}

export { ROLE_HIERARCHY };
