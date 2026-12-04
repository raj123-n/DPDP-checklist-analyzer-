import mongoose from 'mongoose';
import { config } from './index';
import { logger } from '../utils/logger';

export async function connectDatabase(): Promise<boolean> {
  if (!config.db.uri) {
    logger.info('No MONGODB_URI configured — running in Standalone DPDP Auditor Mode.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(config.db.uri, {
      serverSelectionTimeoutMS: 2500,
      socketTimeoutMS: 15000,
    });
    logger.info(`MongoDB connected: ${mongoose.connection.host}`);

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting to reconnect...');
    });
    return true;
  } catch (error) {
    logger.warn('MongoDB unavailable on ' + config.db.uri + ' — running in Standalone DPDP Auditor Mode with In-Memory Telemetry & Real-Time Security Tooling.');
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected.');
  } catch {
    // ignore
  }
}
