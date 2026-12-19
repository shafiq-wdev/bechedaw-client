import { randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { NextFunction, Request, Response } from 'express';

const requestIds = new WeakMap<IncomingMessage, string>();

function readIncomingId(req: IncomingMessage): string {
  const header = req.headers['x-request-id'];
  const candidate = Array.isArray(header) ? header[0] : header;
  return candidate && candidate.length > 0 && candidate.length <= 128 ? candidate : randomUUID();
}

/** Assign a request id before pino-http runs. */
export function assignRequestId(req: Request, _res: Response, next: NextFunction): void {
  requestIds.set(req, readIncomingId(req));
  next();
}

/** Return the request id, generating one if the middleware chain was skipped (e.g. in tests). */
export function getRequestId(req: IncomingMessage): string {
  const existing = requestIds.get(req);
  if (existing) {
    return existing;
  }
  const created = readIncomingId(req);
  requestIds.set(req, created);
  return created;
}

/** Expose the request id to response locals (for error envelopes) and the X-Request-Id header. */
export function exposeRequestId(req: Request, res: Response, next: NextFunction): void {
  const requestId = getRequestId(req);
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}
