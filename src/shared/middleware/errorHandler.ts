import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';

export class BusinessError extends Error {
  constructor(message: string, public statusCode: number = 422, public code: string = 'BUSINESS_RULE') {
    super(message);
    this.name = 'BusinessError';
  }
}

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err);

  if (err instanceof BusinessError) {
    return res.status(err.statusCode).json(error(err.message, err.code));
  }

  if (err.name === 'ZodError') {
    return res.status(400).json(error('Validation Error', 'VALIDATION_ERROR', err.errors));
  }

  res.status(500).json(error(err.message || 'Internal Server Error', 'INTERNAL_ERROR'));
}
