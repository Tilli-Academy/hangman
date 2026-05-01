import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/errors';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({ detail: err.detail });
  }

  if (err.name === 'ValidationError' && err.statusCode === 422) {
    return res.status(422).json({ detail: err.detail || err.message });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({ detail: 'Internal server error' });
}
