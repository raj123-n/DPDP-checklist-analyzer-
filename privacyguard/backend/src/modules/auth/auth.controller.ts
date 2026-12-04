import { Request, Response } from 'express';
import { authService } from './auth.service';
import {
  setAccessTokenCookie,
  setRefreshTokenCookie,
  clearAuthCookies,
  successResponse,
  errorResponse,
} from '../../utils/response';
import { writeAuditLog } from '../../middleware/auditLogger';
import { loginSchema, changePasswordSchema } from './auth.validators';

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors, 'VALIDATION_ERROR');
    return;
  }

  const { email, password } = parsed.data;

  try {
    const result = await authService.login(email, password);

    if (!result) {
      await writeAuditLog({
        action: 'LOGIN_FAILED',
        resourceType: 'auth',
        userEmail: email,
        ipAddress: req.ip,
        success: false,
        errorMessage: 'Invalid credentials',
      });
      errorResponse(res, 'Invalid email or password', 401, undefined, 'INVALID_CREDENTIALS');
      return;
    }

    const { user, accessToken, refreshToken } = result;
    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, refreshToken);

    await writeAuditLog({
      orgId: user.orgId?.toString(),
      userId: user._id.toString(),
      userEmail: user.email,
      userRole: user.role,
      action: 'LOGIN',
      resourceType: 'auth',
      ipAddress: req.ip,
    });

    successResponse(res, {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        orgId: user.orgId,
        department: user.department,
      },
    }, 'Login successful');
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'ACCOUNT_LOCKED') {
      errorResponse(res, 'Account is temporarily locked due to too many failed attempts. Try again in 15 minutes.', 429, undefined, 'ACCOUNT_LOCKED');
      return;
    }
    errorResponse(res, 'Login failed', 500);
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  await writeAuditLog({
    orgId: req.user?.orgId || undefined,
    userId: req.user?.userId,
    userEmail: req.user?.email,
    userRole: req.user?.role,
    action: 'LOGOUT',
    resourceType: 'auth',
    ipAddress: req.ip,
  });

  clearAuthCookies(res);
  successResponse(res, null, 'Logged out successfully');
}

export async function refreshTokens(req: Request, res: Response): Promise<void> {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) {
    errorResponse(res, 'No refresh token provided', 401);
    return;
  }

  const result = await authService.refresh(refreshToken);
  if (!result) {
    clearAuthCookies(res);
    errorResponse(res, 'Invalid or expired refresh token', 401, undefined, 'TOKEN_INVALID');
    return;
  }

  setAccessTokenCookie(res, result.accessToken);
  setRefreshTokenCookie(res, result.refreshToken);
  successResponse(res, null, 'Tokens refreshed');
}

export async function getMe(req: Request, res: Response): Promise<void> {
  successResponse(res, req.user);
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    errorResponse(res, 'Validation failed', 422, parsed.error.errors);
    return;
  }

  const { currentPassword, newPassword } = parsed.data;
  const userId = req.user?.userId;
  if (!userId) {
    errorResponse(res, 'Unauthorized', 401);
    return;
  }

  const success = await authService.changePassword(userId, currentPassword, newPassword);
  if (!success) {
    errorResponse(res, 'Current password is incorrect', 400, undefined, 'WRONG_PASSWORD');
    return;
  }

  clearAuthCookies(res); // Force re-login after password change
  await writeAuditLog({
    userId,
    userEmail: req.user?.email,
    action: 'PASSWORD_CHANGED',
    resourceType: 'auth',
    ipAddress: req.ip,
  });
  successResponse(res, null, 'Password changed successfully. Please log in again.');
}
