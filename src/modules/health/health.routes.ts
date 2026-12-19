import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRouter = Router();

/** Liveness: the process is up. */
healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

/** Readiness: dependencies (MongoDB) are reachable. */
healthRouter.get('/ready', (_req, res) => {
  const db = mongoose.connection.readyState === 1 ? 'ok' : 'unavailable';
  const ready = db === 'ok';
  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not_ready',
    checks: { db },
  });
});
