import { Router } from 'express';
import { z } from 'zod';
import { supabase } from '../lib/supabase';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth';

export const profilesRouter = Router();
const profileSchema = z.object({
  role: z.enum(['candidate', 'recruiter']),
  full_name: z.string().min(2).max(100),
  headline: z.string().max(160).optional(),
  location: z.string().max(120).optional(),
  years_experience: z.number().min(0).max(60).default(0),
  skills: z.array(z.string().min(1).max(50)).max(50).default([]),
  bio: z.string().max(5000).optional(),
  resume_text: z.string().max(12000).optional()
});

profilesRouter.put('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid profile payload', details: parsed.error.flatten() });
  if (!supabase || !req.userId) return res.status(503).json({ error: 'Supabase is not configured' });
  const profile = parsed.data;
  const { data, error } = await supabase.from('profiles').upsert({
    id: req.userId, ...profile, embedding: null, embedding_status: 'pending'
  }).select('id,role,full_name,headline,location,years_experience,skills,embedding_status').single();
  if (error) return res.status(400).json({ error: error.message });
  const text = [profile.full_name, profile.headline, profile.bio, profile.resume_text, profile.skills.join(', '), profile.location].filter(Boolean).join('\n');
  const { error: queueError } = await supabase.from('embedding_tasks').insert({ record_type: 'profile', record_id: req.userId, text });
  if (queueError) return res.status(500).json({ error: 'Profile saved but embedding could not be queued', details: queueError.message });
  return res.status(202).json({ data, message: 'Profile saved; embedding queued' });
});
