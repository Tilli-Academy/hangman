import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const detail = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
        const error = new Error(detail) as any;
        error.statusCode = 422;
        error.detail = detail;
        error.name = 'ValidationError';
        throw error;
      }
      throw err;
    }
  };
}
