import dotenv from 'dotenv';
dotenv.config({ path: process.env.ENV_FILE ?? '../../.env' });
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { jobsRouter } from './routes/jobs';
import { matchesRouter } from './routes/matches';
import { profilesRouter } from './routes/profiles';
import { startEmbeddingWorker } from './lib/embedding-worker';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN?.split(',') ?? ['http://localhost:3000'] }));
app.use(express.json({ limit: '1mb' }));
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'matchforge-api' }));
app.use('/api/jobs', jobsRouter);
app.use('/api/profiles', profilesRouter);
app.use('/api/matches', matchesRouter);
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
const port = Number(process.env.API_PORT ?? 4000);
app.listen(port, () => {
  console.log(`MatchForge API listening on ${port}`);
  startEmbeddingWorker();
});
