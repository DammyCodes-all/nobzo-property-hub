import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export interface RequestWithId extends Request {
  requestId?: string;
}

/**
 * Accepts an inbound x-request-id or generates one, exposes it on the
 * request and echoes it in the response header.
 */
export function requestIdMiddleware(
  req: RequestWithId,
  res: Response,
  next: NextFunction,
): void {
  const incoming = req.get('x-request-id');
  req.requestId = req.requestId ?? (incoming?.trim() ? incoming.trim() : randomUUID());
  res.setHeader('x-request-id', req.requestId);
  next();
}
