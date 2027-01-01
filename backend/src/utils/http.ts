import type { NextFunction, Request, Response } from 'express';
export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) { super(message); }
}
export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => { Promise.resolve(fn(req, res, next)).catch(next); };
export function ok(res: Response, data: unknown, status = 200): void { res.status(status).json({ success: true, data }); }
export function todayKey(d = new Date()): string { return d.toISOString().slice(0, 10); } // UTC date key YYYY-MM-DD
export function isDateKey(s: unknown): s is string { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)); }
export function pagination(req: Request): { page: number; limit: number; skip: number } {
  const page = Math.max(1, Number(req.query.page ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 50) || 50));
  return { page, limit, skip: (page - 1) * limit };
}
export function isDuplicateKey(err: unknown): boolean { return !!err && typeof err === 'object' && (err as any).code === 11000; }
