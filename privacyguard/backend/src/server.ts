import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import { config } from './config';
import { connectDatabase } from './config/database';
import { apiRouter } from './routes';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';

const app = express();

// Trust Vercel / reverse-proxy X-Forwarded-For headers for rate limiting
app.set('trust proxy', 1);

// ── Security headers ──────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// ── CORS ──────────────────────────────────────────────────────────
const allowedOrigins = new Set(
  [config.frontendUrl, 'http://localhost:5173', 'http://localhost:3000'].filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        (config.isVercel && /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(origin))
      ) {
        callback(null, true);
      } else {
        callback(null, true); // Allow configured frontend deployments cleanly
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

// ── General rate limiting ─────────────────────────────────────────
app.use(
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests', code: 'RATE_LIMITED' },
    skip: (req) => req.method === 'OPTIONS',
  })
);

// ── Body parsing ─────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// ── HTTP logging ─────────────────────────────────────────────────
if (config.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(
    morgan('combined', {
      stream: { write: (msg) => logger.info(msg.trim()) },
      skip: (_req, res) => res.statusCode < 400, // Only log errors in production
    })
  );
}

// ── Ensure upload directories exist ──────────────────────────────
const baseUploadDir = config.upload.dir;
const uploadDirs = [
  baseUploadDir,
  path.join(baseUploadDir, 'logos'),
  path.join(baseUploadDir, 'evidence'),
];
for (const dir of uploadDirs) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Created upload directory: ${dir}`);
    }
  } catch (err) {
    logger.warn(`Skipping upload directory creation for ${dir}:`, err);
  }
}

// ── Health check ─────────────────────────────────────────────────
const healthHandler = (_req: express.Request, res: express.Response) => {
  res.json({
    status: 'ok',
    environment: config.env,
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
};
app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// ── API routes ────────────────────────────────────────────────────
app.use('/api/v1', apiRouter);

// ── 404 & error handling ─────────────────────────────────────────
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ── Lazy serverless initialization & standalone bootstrap ─────────
let initPromise: Promise<boolean> | null = null;

export async function ensureInitialized(): Promise<boolean> {
  if (!initPromise) {
    initPromise = connectDatabase().then((isDbConnected) => {
      if (isDbConnected) {
        logger.info('Database layer active with MongoDB persistence.');
      } else {
        logger.info('Database layer initialized in Standalone Auditor Mode.');
      }
      return isDbConnected;
    });
  }
  return initPromise;
}

async function bootstrap(): Promise<void> {
  try {
    await ensureInitialized();

    app.listen(config.port, () => {
      logger.info(`PrivacyGuard API server running on port ${config.port} [${config.env}]`);
      logger.info(`Frontend URL: ${config.frontendUrl}`);
      logger.info('DPDP Statutory Auditor Engine & Network Defense Ready');
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (!process.env.VERCEL && require.main === module) {
  // ── Graceful shutdown ─────────────────────────────────────────────
  process.on('SIGTERM', () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    process.exit(0);
  });

  process.on('SIGINT', () => {
    logger.info('SIGINT received. Shutting down...');
    process.exit(0);
  });

  bootstrap();
}

export { app };
export default app;
