import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, refreshTokens, getMe, changePassword } from './auth.controller';
import { authenticate, requireStrictAuth } from '../../middleware/authenticate';
import { config } from '../../config';

const router = Router();

const authRateLimit = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.authMax,
  message: { success: false, error: 'Too many requests, please try again later.', code: 'RATE_LIMITED' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 */
router.post('/login', authRateLimit, login);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout and clear session cookies
 */
router.post('/logout', authenticate, logout);

/**
 * @openapi
 * /api/v1/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token using refresh cookie
 */
router.post('/refresh', refreshTokens);

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user
 */
router.get('/me', requireStrictAuth, getMe);

/**
 * @openapi
 * /api/v1/auth/change-password:
 *   post:
 *     tags: [Auth]
 *     summary: Change password for current user
 */
router.post('/change-password', requireStrictAuth, changePassword);

export { router as authRouter };
