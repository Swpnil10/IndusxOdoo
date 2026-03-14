import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import prisma from '../../config/database';
import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';

export interface AccessTokenPayload {
  sub:   string;   // user.id
  email: string;
  role:  string;   // 'admin' | 'manager' | 'staff'
  jti:   string;   // unique ID for revocation
  warehouseId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user: AccessTokenPayload;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json(error('Unauthenticated'));
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
    // Check revocation list
    const revoked = await prisma.revokedToken.findUnique({ where: { jti: payload.jti } });
    if (revoked) {
      res.status(401).json(error('Token revoked'));
      return;
    }
    req.user = payload;
    next();
  } catch {
    res.status(401).json(error('Invalid token'));
    return;
  }
}
