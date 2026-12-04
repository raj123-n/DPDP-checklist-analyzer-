import { Response } from 'express';
import { config } from '../config';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'strict' as const,
  path: '/',
};

export function setAccessTokenCookie(res: Response, token: string): void {
  res.cookie('access_token', token, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });
}

export function setRefreshTokenCookie(res: Response, token: string): void {
  res.cookie('refresh_token', token, {
    ...COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie('access_token', COOKIE_OPTIONS);
  res.clearCookie('refresh_token', COOKIE_OPTIONS);
}

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
  code?: string;
}

export function successResponse<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode = 200,
  pagination?: ApiSuccess['pagination']
): Response {
  const body: ApiSuccess<T> = { success: true, data };
  if (message) body.message = message;
  if (pagination) body.pagination = pagination;
  return res.status(statusCode).json(body);
}

export function errorResponse(
  res: Response,
  error: string,
  statusCode = 500,
  details?: unknown,
  code?: string
): Response {
  const body: ApiError = { success: false, error };
  if (details) body.details = details;
  if (code) body.code = code;
  return res.status(statusCode).json(body);
}
