import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { IUser } from '../models/User';

export interface TokenPayload {
  userId: string;
  orgId: string | null;
  role: string;
  email: string;
}

export function generateAccessToken(user: IUser): string {
  const payload: TokenPayload = {
    userId: user._id.toString(),
    orgId: user.orgId?.toString() || null,
    role: user.role,
    email: user.email,
  };
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function generateRefreshToken(user: IUser): string {
  return jwt.sign(
    { userId: user._id.toString() },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
}

export function verifyRefreshToken(token: string): { userId: string } {
  return jwt.verify(token, config.jwt.refreshSecret) as { userId: string };
}
