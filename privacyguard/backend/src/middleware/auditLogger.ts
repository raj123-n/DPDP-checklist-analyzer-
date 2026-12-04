import { Request, Response, NextFunction } from 'express';
import { AuditLog } from '../models/AuditLog';
import { logger } from '../utils/logger';

export interface AuditOptions {
  action: string;
  resourceType: string;
  getResourceId?: (req: Request, result?: unknown) => string | undefined;
  getChanges?: (
    req: Request,
    result?: unknown
  ) => { before?: Record<string, unknown>; after?: Record<string, unknown> } | undefined;
}

/**
 * Middleware factory: logs an audit record after the response is sent.
 */
export function auditLog(options: AuditOptions) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    // Capture after the route has processed (via res.on finish)
    const originalJson = _res.json.bind(_res);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (_res as any).json = async function (body: any) {
      try {
        const success = body?.success !== false;
        await AuditLog.create({
          orgId: req.user?.orgId || undefined,
          userId: req.user?.userId || undefined,
          userEmail: req.user?.email,
          userRole: req.user?.role,
          action: options.action,
          resourceType: options.resourceType,
          resourceId: options.getResourceId?.(req, body?.data),
          changes: options.getChanges?.(req, body?.data),
          ipAddress: req.ip || req.socket?.remoteAddress,
          userAgent: req.headers['user-agent'],
          success,
          errorMessage: !success ? body?.error : undefined,
        });
      } catch (e) {
        logger.error('Failed to write audit log:', e);
      }
      return originalJson(body);
    };
    next();
  };
}

/**
 * Standalone function to write an audit log entry.
 */
export async function writeAuditLog(params: {
  orgId?: string | null;
  userId?: string | null;
  userEmail?: string;
  userRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  changes?: { before?: Record<string, unknown>; after?: Record<string, unknown> };
  ipAddress?: string;
  success?: boolean;
  errorMessage?: string;
}): Promise<void> {
  try {
    await AuditLog.create({
      ...params,
      success: params.success !== false,
    });
  } catch (e) {
    logger.error('Failed to write audit log:', e);
  }
}
