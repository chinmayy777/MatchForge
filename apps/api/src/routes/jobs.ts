import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth';

export const jobsRouter = Router();
const schema = z.object({
  title: z.string().min(3).max(120),
  company: z.string().min(2).max(120),
  description: z.string().min(30).max(20000),
  location: z.string().max(120).optional(),
  employment_type: z.enum(['full_time','part_time','contract','internship']).default('full_time'),
  min_experience: z.number().min(0).max(60).default(0),
  max_experience: z.number().min(0).max(60).optional(),
  required_skills: z.array(z.string().min(1).max(50)).max(40).default([])
}).refine(v => v.max_experience === undefined || v.max_experience >= v.min_experience, {
  message: 'max_experience must be greater than or equal to min_experience',
  path: ['max_experience']
});

jobsRouter.get('/', async (_req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('jobs')
    .select('id,title,company,description,location,employment_type,min_experience,max_experience,required_skills,embedding_status,created_at')
    .eq('is_active', true).order('created_at', { ascending: false }).limit(50);
  if (error) return res.status(500).json({ error: error.message });
  return res.json({ data });
});

jobsRouter.post('/', requireAuth, (req, res, next) => requireRole('recruiter', req as AuthenticatedRequest, res, next), async (req: AuthenticatedRequest, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid job payload', details: parsed.error.flatten() });
  if (!supabase || !req.userId) return res.status(503).json({ error: 'Supabase is not configured' });
  const { data, error } = await supabase.from('jobs').insert({
    ...parsed.data, recruiter_id: req.userId, embedding_status: 'pending'
  }).select('id,title,company,location,employment_type,required_skills,embedding_status').single();
  if (error) return res.status(400).json({ error: error.message });
  const embeddingText = [parsed.data.title, parsed.data.company, parsed.data.description, parsed.data.location, parsed.data.required_skills.join(', ')].filter(Boolean).join('\n');
  const { error: queueError } = await supabase.from('embedding_tasks').insert({
    record_type: 'job', record_id: data.id, text: embeddingText
  });
  if (queueError) return res.status(500).json({ error: 'Job created but embedding could not be queued', details: queueError.message });
  return res.status(202).json({ data, message: 'Job created; embedding queued' });
});
