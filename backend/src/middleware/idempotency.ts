import type { NextFunction, Request, Response } from 'express';
import { IdempotencyKey } from '../models';
import { isDuplicateKey } from '../utils/http';
/**
 * Optional Idempotency-Key header support for mutating routes.
 * First request reserves (user,key,route); replay returns the stored response.
 * Domain-level unique references (completions, claims, purchases) are the hard guard;
 * this layer makes retries return the original response body.
 */
export async function idempotency(req: Request, res: Response, next: NextFunction): Promise<void> {
  const key = req.header('Idempotency-Key');
  if (!key || !req.user || req.method === 'GET') return next();
  const route = `${req.method} ${req.baseUrl}${req.path}`;
  const existing = await IdempotencyKey.findOne({ userId: req.user.id, key, route }).lean();
  if (existing?.response) { res.status(existing.statusCode ?? 200).json(existing.response); return; }
  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (res.statusCode < 400) {
      IdempotencyKey.create({ userId: req.user!.id, key, route, statusCode: res.statusCode, response: body })
        .catch((e) => { if (!isDuplicateKey(e)) console.error('idempotency store failed', e); });
    }
    return originalJson(body as any);
  }) as typeof res.json;
  next();
}
