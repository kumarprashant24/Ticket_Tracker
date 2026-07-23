import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { logger } from '../config/logger';
import { AppError, isAppError } from '../utils/app-error';
import { ApiErrorBody } from '../types/api.types';

export function notFoundHandler(_req: Request, res: Response) {
  const body: ApiErrorBody = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  };
  res.status(404).json(body);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (isAppError(err)) {
    const body: ApiErrorBody = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const body: ApiErrorBody = {
        success: false,
        error: {
          code: 'DUPLICATE',
          message: 'Duplicate record',
        },
      };
      res.status(409).json(body);
      return;
    }
    if (err.code === 'P2025') {
      const body: ApiErrorBody = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Record not found',
        },
      };
      res.status(404).json(body);
      return;
    }
  }

  logger.error('Unhandled error', {
    error: err instanceof Error ? err.message : String(err),
  });

  const body: ApiErrorBody = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  };
  res.status(500).json(body);
}
