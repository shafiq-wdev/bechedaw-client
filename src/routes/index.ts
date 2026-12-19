import { Router } from 'express';

/**
 * Domain API router (`/api/v1`).
 * Domain modules are mounted here in later phases — see src/modules/README.md and docs/api/api-contract.md.
 */
export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.json({ data: { name: 'Bechedaw API', version: 'v1' } });
});
