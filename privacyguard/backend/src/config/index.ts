import 'dotenv/config';
import os from 'os';
import path from 'path';

const isVercel = Boolean(process.env.VERCEL);

if (!process.env.MONGODB_URI) {
  console.warn('[PrivacyGuard Config] MONGODB_URI not set — starting in Standalone Auditor Mode.');
}
if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
  console.warn('[PrivacyGuard Config] JWT secrets not set via env — using ephemeral fallback secrets.');
}

export const config = {
  env: process.env.NODE_ENV || (isVercel ? 'production' : 'development'),
  port: parseInt(process.env.PORT || '5000', 10),
  frontendUrl: process.env.FRONTEND_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173'),
  isVercel,

  db: {
    uri: process.env.MONGODB_URI || '',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'ephemeral-dev-jwt-secret-change-in-production-64-chars-minimum',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'ephemeral-dev-refresh-secret-change-in-production-64-chars-min',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  csrf: {
    secret: process.env.CSRF_SECRET || 'csrf-secret-change-me',
  },

  upload: {
    dir: process.env.UPLOAD_DIR || (isVercel ? path.join(os.tmpdir(), 'privacyguard-uploads') : './uploads'),
    maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || '25', 10),
  },

  email: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'PrivacyGuard <noreply@example.com>',
  },

  ai: {
    provider: process.env.AI_PROVIDER || 'openai',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    authMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10', 10),
  },

  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || 'admin@privacyguard.io',
    password: process.env.SUPER_ADMIN_PASSWORD || 'Admin@123!ChangeMe',
    firstName: process.env.SUPER_ADMIN_FIRST_NAME || 'Platform',
    lastName: process.env.SUPER_ADMIN_LAST_NAME || 'Admin',
  },

  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
};
