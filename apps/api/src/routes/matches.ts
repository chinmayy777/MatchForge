import {Router} from 'express';
import {z} from 'zod';
import {supabase} from '../lib/supabase';
export const matchesRouter=Router();
const schema=z.object({candidate_id:z.string().uuid(),limit:z.number().int().min(1).max(100).default(20)});
matchesRouter.post('/jobs-for-candidate',async(req,res)=>{
 const parsed=schema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({error:'Invalid match request',details:parsed.error.flatten()});
 if(!supabase)return res.status(503).json({error:'Supabase is not configured'});
 const {data:candidate,error:ce}=await supabase.from('profiles').select('skills,years_experience,location,embedding').eq('id',parsed.data.candidate_id).single();
 if(ce||!candidate)return res.status(404).json({error:'Candidate profile not found'});
 if(!candidate.embedding)return res.status(409).json({error:'Candidate embedding is not ready yet'});
 const {data,error}=await supabase.rpc('match_jobs_for_candidate',{
  query_embedding:candidate.embedding,candidate_skills:candidate.skills??[],
  candidate_experience:candidate.years_experience??0,candidate_location:candidate.location,result_limit:parsed.data.limit
 });
 if(error)return res.status(500).json({error:error.message});
 return res.json({data});
});
