import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { getDb } from './db.ts';
import { attachUser } from './middleware/auth.ts';
import adminRouter from './routes/admin.ts';
import authRouter from './routes/auth.ts';
import campaignRouter from './routes/campaign.ts';
import contestsRouter from './routes/contests.ts';
import executeRouter from './routes/execute.ts';
import problemsRouter from './routes/problems.ts';
import workspaceExtrasRouter from './routes/workspaceExtras.ts';
import { seedDatabaseIfEmpty } from './seed.ts';

const PORT = Number(process.env.PORT) || 4000;

export function createApp() {
  getDb();
  seedDatabaseIfEmpty();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(attachUser);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'code-royale-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter);
  app.use('/api', problemsRouter);
  app.use('/api', executeRouter);
  app.use('/api', contestsRouter);
  app.use('/api', adminRouter);
  app.use('/api', workspaceExtrasRouter);
  app.use('/api', campaignRouter);

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[CODE ROYALE API ERROR]', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  });

  return app;
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server\\index.ts') || process.argv[1].endsWith('server/index.ts'));

if (isDirectRun) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[CODE ROYALE] API & Execution Engine listening on http://localhost:${PORT}`);
  });
}
