import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
  LoggerService,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

import config from '../../../config/config';
import { requestIdFor } from '../../utils/request-correlation';
import { safeRequestPath } from '../../utils/request-path';
import { BaseException } from '../base-exception';

interface IHttpExceptionResponse {
  message?: string | string[];
  error?: string | null;
  error_code?: string;
  retry_after_seconds?: number;
}

interface IValidationErrorResponse {
  message?: string | string[];
  error?: string;
}

interface IValidationError {
  response?: IValidationErrorResponse;
  status?: number;
}

interface IDatabaseError {
  code?: string;
  detail?: unknown;
  meta?: unknown;
}

interface IErrorResponse {
  status_code: number;
  message: string | string[];
  error: string | null;
  data: null;
  timestamp: string;
  path: string;
  method: string;
  request_id: string;
  error_code?: string;
  retry_after_seconds?: number;
}

interface IRequestWithUser extends Request {
  user?: {
    id?: string;
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<IRequestWithUser>();
    const requestPath = safeRequestPath(request);
    const requestId = requestIdFor(request);
    const publicDiscovery = requestPath.includes('/public/');

    let status: number;
    let message: string | string[];
    let error: string | null = null;
    let errorCode: string | undefined;
    let retryAfterSeconds: number | undefined;
    const isDev = config().env !== 'production';

    // Handle HttpException and its subclasses (including BaseException)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as IHttpExceptionResponse;
        message = responseObj.message || 'An error occurred';
        error = responseObj.error || null;
        errorCode = responseObj.error_code;
        retryAfterSeconds = responseObj.retry_after_seconds;
      } else {
        message = 'An error occurred';
      }

      // Log BaseException with additional context
      if (exception instanceof BaseException) {
        const logMessage = `HTTP exception - Status: ${status} - Path: ${request.method} ${requestPath} - UserId: ${request.user?.id || 'anonymous'} - RequestId: ${requestId}`;
        const logLevel = status >= 500 ? 'error' : 'warn';
        if (logLevel === 'error') {
          this.logger.error(logMessage, undefined, GlobalExceptionFilter.name);
        } else {
          this.logger.warn(logMessage, GlobalExceptionFilter.name);
        }
      } else {
        // Log other HttpExceptions
        const logMessage = `HTTP exception - Status: ${status} - Path: ${request.method} ${requestPath} - RequestId: ${requestId}`;
        const logLevel = status >= 500 ? 'error' : 'warn';
        if (logLevel === 'error') {
          this.logger.error(logMessage, undefined, GlobalExceptionFilter.name);
        } else {
          this.logger.warn(logMessage, GlobalExceptionFilter.name);
        }
      }
    }
    // Handle validation errors (class-validator)
    else if (
      exception &&
      typeof exception === 'object' &&
      'response' in exception &&
      ('message' in (exception as IValidationError).response ||
        'status' in exception)
    ) {
      const validationError = exception as IValidationError;
      status = validationError.status || HttpStatus.BAD_REQUEST;
      message = validationError.response?.message || 'Validation failed';
      error = validationError.response?.error || 'Validation Error';

      this.logger.warn(
        `Validation Error - Status: ${status} - Path: ${request.method} ${requestPath} - RequestId: ${requestId}`,
        GlobalExceptionFilter.name,
      );
    }
    // Handle database errors (TypeORM, Prisma, etc.)
    else if (
      exception &&
      typeof exception === 'object' &&
      ('code' in exception || 'detail' in exception || 'meta' in exception)
    ) {
      const dbError = exception as IDatabaseError;
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Database operation failed';
      error =
        !publicDiscovery &&
        typeof dbError.code === 'string' &&
        /^[A-Z0-9_]{1,20}$/.test(dbError.code)
          ? dbError.code
          : 'DATABASE_ERROR';

      this.logger.error(
        `Database Error - Code: ${publicDiscovery ? 'DATABASE_ERROR' : error} - Path: ${request.method} ${requestPath} - RequestId: ${requestId}`,
        undefined,
        GlobalExceptionFilter.name,
      );
    }
    // Handle unknown errors
    else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';
      error = 'INTERNAL_SERVER_ERROR';

      this.logger.error(
        `Unhandled Exception - Path: ${request.method} ${requestPath} - UserId: ${request.user?.id || 'anonymous'} - RequestId: ${requestId}`,
        undefined,
        GlobalExceptionFilter.name,
      );
    }

    // Normalize message - keep as string or array based on original format
    const normalizedMessage = Array.isArray(message) ? message : message;

    const errorResponse: IErrorResponse = {
      status_code: status,
      message: normalizedMessage,
      error: error,
      data: null,
      timestamp: new Date().toISOString(),
      path: requestPath,
      method: request.method,
      request_id: requestId,
    };

    if (errorCode) errorResponse.error_code = errorCode;
    if (
      Number.isInteger(retryAfterSeconds) &&
      retryAfterSeconds !== undefined &&
      retryAfterSeconds > 0
    ) {
      errorResponse.retry_after_seconds = retryAfterSeconds;
      response.setHeader('Retry-After', String(retryAfterSeconds));
    }

    // Sanitize response in production for security
    if (!isDev && status >= 500) {
      errorResponse.message = 'An internal server error occurred';
      errorResponse.error = 'Internal Server Error';
    }

    response.status(status).json(errorResponse);
  }
}
