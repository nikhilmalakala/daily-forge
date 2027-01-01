import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/http';
import type { Role } from '../../../shared/types';
export interface AuthUser { id: string; role: Role; email: string }
declare global { namespace Express { interface Request { user?: AuthUser } } }
export function signToken(user: { id: string; role: Role; email: string }): string {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn as any });
}
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(new HttpError(401, 'UNAUTHORIZED', 'Missing bearer token'));
  try {
    const payload = jwt.verify(token, env.jwtSecret) as any;
    req.user = { id: String(payload.sub), role: payload.role === 'admin' ? 'admin' : 'user', email: String(payload.email ?? '') };
    next();
  } catch { next(new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token')); }
}
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'FORBIDDEN', 'Admin role required'));
  next();
}
export const uid = (req: Request): string => req.user!.id;
