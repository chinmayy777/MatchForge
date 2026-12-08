import {Router} from 'express';
import {z} from 'zod';
import {supabase} from '../lib/supabase';
export const jobsRouter=Router();
const schema=z.object({
 recruiter_id:z.string().uuid(),title:z.string().min(3).max(120),company:z.string().min(2).max(120),
 description:z.string().min(30).max(20000),location:z.string().max(120).optional(),
 employment_type:z.enum(['full_time','part_time','contract','internship']).default('full_time'),
 min_experience:z.number().min(0).max(60).default(0),max_experience:z.number().min(0).max(60).optional(),
 required_skills:z.array(z.string().min(1).max(50)).max(40).default([])
});
jobsRouter.get('/',async(_req,res)=>{
 if(!supabase)return res.status(503).json({error:'Supabase is not configured'});
 const {data,error}=await supabase.from('jobs').select('id,title,company,description,location,employment_type,min_experience,max_experience,required_skills,created_at').eq('is_active',true).order('created_at',{ascending:false}).limit(50);
 if(error)return res.status(500).json({error:error.message});
 return res.json({data});
});
jobsRouter.post('/',async(req,res)=>{
 const parsed=schema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({error:'Invalid job payload',details:parsed.error.flatten()});
 if(!supabase)return res.status(503).json({error:'Supabase is not configured'});
 const {data,error}=await supabase.from('jobs').insert(parsed.data).select().single();
 if(error)return res.status(400).json({error:error.message});
 return res.status(201).json({data});
});
