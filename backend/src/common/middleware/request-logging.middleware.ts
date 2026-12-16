import type { NextFunction, Request, Response } from 'express';

interface RequestWithId extends Request {
  requestId?: string;
}

/**
 * Logs method, path, status, duration and request ID on response finish.
 * Never logs bodies, headers, or credentials.
 */
export function requestLoggingMiddleware(
  req: RequestWithId,
  res: Response,
  next: NextFunction,
): void {
  const startedAt = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const url = req.originalUrl ?? req.url;
    // Strip query string so search terms are not written to logs.
    const pathOnly = url.split('?')[0];
    console.log(
      `${req.method} ${pathOnly} ${res.statusCode} ${durationMs}ms requestId=${req.requestId ?? '-'}`,
    );
  });
  next();
}
