import { Router } from 'express';
import { z } from 'zod';
import { HealthRecord, User } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, isDateKey, ok, pagination, todayKey } from '../utils/http';
import { bmiFor } from '../../../shared/bmi';

export const healthRouter = Router();
const recordSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  weightKg: z.number().min(10).max(500).optional(), waistCm: z.number().min(30).max(300).optional(),
  heightCm: z.number().min(50).max(300).optional(), note: z.string().max(500).optional(),
}).strip().refine((v) => v.weightKg !== undefined || v.waistCm !== undefined, { message: 'weightKg or waistCm required' });

healthRouter.post('/records', validateBody(recordSchema), asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req)).lean();
  const heightCm = req.body.heightCm ?? user?.heightCm;
  const bmi = req.body.weightKg && heightCm ? bmiFor(req.body.weightKg, heightCm, user?.age ?? undefined) : null;
  const record = await HealthRecord.create({
    userId: uid(req), date: req.body.date ?? todayKey(), weightKg: req.body.weightKg,
    waistCm: req.body.waistCm, heightCm, bmi: bmi?.bmi, bmiClassification: bmi?.classification, note: req.body.note,
  });
  if (req.body.weightKg || heightCm) {
    await User.updateOne({ _id: uid(req) }, { ...(req.body.weightKg ? { weightKg: req.body.weightKg } : {}), ...(heightCm ? { heightCm } : {}) });
  }
  ok(res, { record, bmi }, 201);
}));
healthRouter.get('/records', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (isDateKey(req.query.from) || isDateKey(req.query.to)) filter.date = { ...(isDateKey(req.query.from) ? { $gte: req.query.from } : {}), ...(isDateKey(req.query.to) ? { $lte: req.query.to } : {}) };
  const [records, total] = await Promise.all([
    HealthRecord.find(filter).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(), HealthRecord.countDocuments(filter),
  ]);
  ok(res, { records, page, limit, total });
}));
healthRouter.delete('/records/:id', asyncHandler(async (req, res) => {
  const r = await HealthRecord.findOneAndDelete({ _id: req.params.id, userId: uid(req) });
  if (!r) throw new HttpError(404, 'NOT_FOUND', 'Health record not found');
  ok(res, { deleted: true });
}));
healthRouter.get('/bmi', asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req)).lean();
  const weightKg = Number(req.query.weightKg ?? user?.weightKg);
  const heightCm = Number(req.query.heightCm ?? user?.heightCm);
  if (!(weightKg > 0) || !(heightCm > 0)) throw new HttpError(422, 'VALIDATION_ERROR', 'weightKg and heightCm required (query or profile)');
  ok(res, { ...bmiFor(weightKg, heightCm, user?.age ?? undefined), weightKg, heightCm });
}));
