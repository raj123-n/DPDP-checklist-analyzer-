import argon2 from 'argon2';
import { User, IUser } from '../../models/User';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { logger } from '../../utils/logger';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes

export class AuthService {
  async login(email: string, password: string): Promise<{ user: IUser; accessToken: string; refreshToken: string } | null> {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      // Prevent timing attack by still doing a hash comparison
      await argon2.verify('$argon2id$v=19$m=65536,t=3,p=4$dummy', 'dummy').catch(() => {});
      return null;
    }

    // Check account lock
    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new Error('ACCOUNT_LOCKED');
    }

    if (!user.isActive) {
      return null;
    }

    const isValid = await argon2.verify(user.passwordHash, password);

    if (!isValid) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_TIME);
        logger.warn(`Account locked for user: ${user.email}`);
      }
      await user.save();
      return null;
    }

    // Successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    await user.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return { user, accessToken, refreshToken };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string } | null> {
    try {
      const payload = verifyRefreshToken(refreshToken);
      const user = await User.findById(payload.userId);
      if (!user || !user.isActive) return null;

      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);
      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch {
      return null;
    }
  }

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    const user = await User.findById(userId).select('+passwordHash');
    if (!user) return false;

    const isValid = await argon2.verify(user.passwordHash, currentPassword);
    if (!isValid) return false;

    user.passwordHash = await this.hashPassword(newPassword);
    user.passwordChangedAt = new Date();
    await user.save();
    return true;
  }
}

export const authService = new AuthService();
