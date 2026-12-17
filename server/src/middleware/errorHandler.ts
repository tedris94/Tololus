import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { isAppError } from '../utils/errors';
import { env } from '../config/env';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.flatten(),
    });
  }

  if (isAppError(err)) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }

  console.error(err);
  return res.status(500).json({
    error: env.isProd ? 'Internal server error' : err instanceof Error ? err.message : 'Unknown error',
  });
}
