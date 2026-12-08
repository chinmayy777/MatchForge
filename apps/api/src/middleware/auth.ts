import type { NextFunction, Request, Response, RequestHandler } from 'express';
import { supabase } from '../lib/supabase';

export type AuthenticatedRequest = Request & { userId?: string; userRole?: 'candidate' | 'recruiter' };

export const requireAuth: RequestHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const header = req.header('authorization');
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token || !supabase) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({ error: 'Invalid or expired access token' });
    return;
  }
  req.userId = data.user.id;
  next();
};

export function requireRole(role: 'candidate' | 'recruiter'): RequestHandler {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.userId || !supabase) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const { data, error } = await supabase.from('profiles').select('role').eq('id', req.userId).maybeSingle();
    if (error || !data) {
      res.status(403).json({ error: 'Complete your profile before continuing' });
      return;
    }
    if (data.role !== role) {
      res.status(403).json({ error: `This action requires the ${role} role` });
      return;
    }
    req.userRole = data.role;
    next();
  };
}
