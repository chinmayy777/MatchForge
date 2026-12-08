import { supabase } from './supabase';
import { generateEmbedding, toPgVector } from './embeddings';

type EmbeddingTask = { id: string; record_type: 'job' | 'profile'; record_id: string; text: string; attempts: number };

async function processOne(): Promise<boolean> {
  if (!supabase) return false;
  const { data: queued } = await supabase.from('embedding_tasks').select('*')
    .eq('status', 'queued').lte('run_after', new Date().toISOString())
    .order('created_at', { ascending: true }).limit(1).maybeSingle();
  if (!queued) return false;

  const { data: claimed, error: claimError } = await supabase.from('embedding_tasks')
    .update({ status: 'processing', locked_at: new Date().toISOString() })
    .eq('id', queued.id).eq('status', 'queued').select('*').maybeSingle();
  if (claimError || !claimed) return false;

  const task = claimed as EmbeddingTask;
  try {
    const vector = toPgVector(await generateEmbedding(task.text));
    const table = task.record_type === 'job' ? 'jobs' : 'profiles';
    const { error } = await supabase.from(table).update({ embedding: vector, embedding_status: 'ready' }).eq('id', task.record_id);
    if (error) throw error;
    await supabase.from('embedding_tasks').update({ status: 'completed', locked_at: null, last_error: null }).eq('id', task.id);
  } catch (error) {
    const attempts = task.attempts + 1;
    const terminal = attempts >= 5;
    const message = error instanceof Error ? error.message.slice(0, 1000) : 'Unknown embedding error';
    await supabase.from('embedding_tasks').update({
      status: terminal ? 'failed' : 'queued',
      attempts,
      run_after: new Date(Date.now() + Math.min(60_000 * 2 ** attempts, 60 * 60_000)).toISOString(),
      locked_at: null,
      last_error: message
    }).eq('id', task.id);
    if (terminal) {
      await supabase.from(table).update({ embedding_status: 'failed' }).eq('id', task.record_id);
      console.error('Embedding task permanently failed', task.id, message);
    }
  }
  return true;
}

let running = false;
export function startEmbeddingWorker() {
  if (running || !supabase) return;
  running = true;
  const tick = async () => {
    try {
      // Drain a small batch, then yield so API requests remain responsive.
      for (let i = 0; i < 3; i++) if (!(await processOne())) break;
    } catch (error) {
      console.error('Embedding worker error', error);
    } finally {
      setTimeout(tick, 2_000);
    }
  };
  void tick();
}
