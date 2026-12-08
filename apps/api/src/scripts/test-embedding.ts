import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? '../../.env' });
import { generateEmbedding, toPgVector } from '../lib/embeddings';

async function main() {
  const sample = 'Backend engineer with TypeScript, Node.js, PostgreSQL, REST APIs, Docker, and experience building scalable services.';
  console.log('Generating embedding locally (first run downloads the model)...');
  const vector = await generateEmbedding(sample);
  const pgVector = toPgVector(vector);
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  console.log('Local embedding test succeeded.');
  console.log(JSON.stringify({
    model: process.env.EMBEDDING_MODEL ?? 'onnx-community/all-MiniLM-L6-v2-ONNX',
    dimensions: vector.length,
    finiteValues: vector.every(Number.isFinite),
    l2Norm: Number(norm.toFixed(6)),
    pgvectorLiteralLength: pgVector.length,
    sampleValues: vector.slice(0, 5).map(value => Number(value.toFixed(6)))
  }, null, 2));
}

main().catch(error => {
  console.error('Embedding test failed:', error instanceof Error ? error.stack ?? error.message : error);
  process.exitCode = 1;
});
