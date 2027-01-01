import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { HttpError } from '../utils/http';
/** Validate (and strip unknown keys, e.g. client-supplied xp/coins) via zod. */
export const validateBody = (schema: ZodSchema) => (req: Request, _res: Response, next: NextFunction): void => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) return next(new HttpError(422, 'VALIDATION_ERROR', 'Invalid request body', parsed.error.flatten()));
  req.body = parsed.data;
  next();
};
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) { res.status(err.status).json({ success: false, error: { code: err.code, message: err.message, details: err.details } }); return; }
  if ((err as any)?.name === 'CastError') { res.status(400).json({ success: false, error: { code: 'BAD_ID', message: 'Invalid id' } }); return; }
  console.error(err);
  res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}
export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
}
