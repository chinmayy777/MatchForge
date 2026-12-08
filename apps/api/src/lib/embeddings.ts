import { InferenceClient } from '@huggingface/inference';

const MODEL = process.env.HF_EMBEDDING_MODEL ?? 'sentence-transformers/all-MiniLM-L6-v2';
let client: InferenceClient | null = null;

function getClient() {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error('HF_TOKEN is required to generate embeddings');
  client ??= new InferenceClient(token);
  return client;
}

export async function generateEmbedding(input: string): Promise<number[]> {
  const text = input.trim().slice(0, 12_000);
  if (!text) throw new Error('Cannot embed empty text');

  const result: unknown = await getClient().featureExtraction({ model: MODEL, inputs: text });
  let values: unknown = result;
  while (Array.isArray(values) && Array.isArray(values[0])) values = values[0];
  if (!Array.isArray(values) || values.length !== 384 || !values.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    throw new Error('Embedding provider returned an unexpected vector; expected 384 finite numbers');
  }
  return values as number[];
}

export function toPgVector(values: number[]): string {
  if (values.length !== 384 || !values.every(Number.isFinite)) throw new Error('Invalid 384-dimensional embedding');
  return `[${values.join(',')}]`;
}
