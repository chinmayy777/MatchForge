import { pipeline } from '@huggingface/transformers';

const MODEL = process.env.EMBEDDING_MODEL ?? 'onnx-community/all-MiniLM-L6-v2-ONNX';
let extractor: any;

async function getExtractor() {
  // The model is downloaded from Hugging Face Hub once and cached locally.
  // Inference itself runs on this machine; no Inference Providers token or credits are used.
  if (!extractor) {
    console.log(`Loading local embedding model: ${MODEL}`);
    extractor = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
    console.log('Local embedding model loaded.');
  }
  return extractor;
}

export async function generateEmbedding(input: string): Promise<number[]> {
  const text = input.trim().slice(0, 12_000);
  if (!text) throw new Error('Cannot embed empty text');

  const model = await getExtractor();
  const output = await model(text, { pooling: 'mean', normalize: true });
  const values: unknown = output.tolist()[0];

  if (!Array.isArray(values) || values.length !== 384 || !values.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    throw new Error('Local model returned an unexpected vector; expected 384 finite numbers');
  }
  return values as number[];
}

export function toPgVector(values: number[]): string {
  if (values.length !== 384 || !values.every(Number.isFinite)) throw new Error('Invalid 384-dimensional embedding');
  return `[${values.join(',')}]`;
}
