import { ExpressErrorMiddlewareInterface, HttpError, Middleware } from 'routing-controllers';
import { Service } from 'typedi';

import { AppError } from '@/exceptions/app-error';
import { Logger } from '@/lib/logger';

import type { NextFunction, Request, Response } from 'express';

/**
 * @description Global error handler. Catches all errors thrown from controllers/services.
 *  Only error formatting + logging + Sentry integration.
 */
@Service()
@Middleware({ type: 'after' })
export class ErrorHandlerMiddleware implements ExpressErrorMiddlewareInterface {
  private readonly log = new Logger(ErrorHandlerMiddleware.name);

  error(error: Error, _req: Request, res: Response, _next: NextFunction): void {
    // routing-controllers HttpError (e.g. from @Authorized() rejection)
    if (error instanceof HttpError) {
      const rawErrors = 'errors' in error ? (error as any).errors : [];

      const errors = this.formatErrors(rawErrors);

      res.status(error.httpCode).json({
        success: false,
        error: {
          status: error.httpCode,
          message: error.message,
          errors,
        },
      });
      return;
    }

    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          status: error.statusCode,
          message: error.message,
        },
      });
      return;
    }

    // Unexpected error - log full stack and return generic 500
    this.log.error(`Unhandled error: ${error.message}`, error);
    res.status(500).json({
      success: false,
      error: {
        status: 500,
        message: 'Internal server error',
      },
    });
  }

  private formatErrors(errors: any): Record<string, string> {
    return errors.map((err: { property: string; constraints?: Record<string, string> }) => ({
      [err.property]: err.constraints ? Object.values(err.constraints).join(', ') : 'Invalid value',
    }));
  }
}
