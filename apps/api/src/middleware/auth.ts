import type { NextFunction, Request, Response } from 'express';
import { supabase } from '../lib/supabase';

export type AuthenticatedRequest = Request & { userId?: string; userRole?: 'candidate' | 'recruiter' };

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !supabase) return res.status(401).json({ error: 'Authentication required' });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: 'Invalid or expired access token' });
  req.userId = data.user.id;
  next();
}

export async function requireRole(role: 'candidate' | 'recruiter', req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.userId || !supabase) return res.status(401).json({ error: 'Authentication required' });
  const { data, error } = await supabase.from('profiles').select('role').eq('id', req.userId).maybeSingle();
  if (error || !data) return res.status(403).json({ error: 'Complete your profile before continuing' });
  if (data.role !== role) return res.status(403).json({ error: `This action requires the ${role} role` });
  req.userRole = data.role;
  next();
}
