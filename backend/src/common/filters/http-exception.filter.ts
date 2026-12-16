import {
  Catch,
  HttpException,
  HttpStatus,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';

import type { RequestWithId } from '../middleware/request-id.middleware';

const STATUS_ERROR_NAMES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
  [HttpStatus.TOO_MANY_REQUESTS]: 'Too Many Requests',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'Service Unavailable',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
};

interface ErrorEnvelope {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  data?: Record<string, unknown>;
  path: string;
  timestamp: string;
  requestId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSqliteConstraintError(error: unknown): boolean {
  if (!isRecord(error) && !(error instanceof Error)) return false;
  const code = isRecord(error) ? error['code'] : undefined;
  const message =
    error instanceof Error ? error.message : String(isRecord(error) ? error['message'] ?? '' : '');
  return (
    (typeof code === 'string' && code.includes('SQLITE_CONSTRAINT')) ||
    message.includes('SQLITE_CONSTRAINT') ||
    message.includes('UNIQUE constraint failed')
  );
}

function isBodyParseError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  return error['type'] === 'entity.parse.failed';
}

/**
 * Normalizes every error to the envelope in docs/api.md.
 * Never returns stack traces or raw database errors.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();

    const path = (request.originalUrl ?? request.url ?? '').split('?')[0];
    const base: Pick<ErrorEnvelope, 'path' | 'timestamp' | 'requestId'> = {
      path,
      timestamp: new Date().toISOString(),
      requestId: request.requestId ?? request.get?.('x-request-id') ?? 'unknown',
    };

    let envelope: ErrorEnvelope;

    if (isBodyParseError(exception)) {
      envelope = {
        statusCode: HttpStatus.BAD_REQUEST,
        error: STATUS_ERROR_NAMES[HttpStatus.BAD_REQUEST],
        message: 'Validation failed',
        details: ['Request body must be valid JSON'],
        ...base,
      };
    } else if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body: unknown = exception.getResponse();
      envelope = this.envelopeFromHttpException(status, body, base);
    } else if (isSqliteConstraintError(exception)) {
      envelope = {
        statusCode: HttpStatus.CONFLICT,
        error: STATUS_ERROR_NAMES[HttpStatus.CONFLICT],
        message: 'Resource conflict',
        ...base,
      };
    } else {
      // Unexpected: log server-side (no stack in the response), return a
      // generic 500.
      console.error(
        `Unhandled error requestId=${base.requestId}`,
        exception instanceof Error ? exception.stack : exception,
      );
      envelope = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: STATUS_ERROR_NAMES[HttpStatus.INTERNAL_SERVER_ERROR],
        message: 'Internal server error',
        ...base,
      };
    }

    response.status(envelope.statusCode).json(envelope);
  }

  private envelopeFromHttpException(
    status: number,
    body: unknown,
    base: Pick<ErrorEnvelope, 'path' | 'timestamp' | 'requestId'>,
  ): ErrorEnvelope {
    const errorName = STATUS_ERROR_NAMES[status] ?? 'Error';

    // Health-down and similar object payloads: keep the payload under `data`.
    if (isRecord(body) && 'database' in body && !('message' in body)) {
      return {
        statusCode: status,
        error: errorName,
        message: 'Database unavailable',
        data: body,
        ...base,
      };
    }

    if (typeof body === 'string') {
      return { statusCode: status, error: errorName, message: body, ...base };
    }

    if (isRecord(body)) {
      const rawMessage: unknown = body['message'];
      const bodyError =
        typeof body['error'] === 'string' ? body['error'] : undefined;

      if (Array.isArray(rawMessage)) {
        // ValidationPipe produces string[] messages.
        return {
          statusCode: status,
          error: bodyError ?? errorName,
          message: 'Validation failed',
          details: rawMessage.map((item) => String(item)),
          ...base,
        };
      }

      return {
        statusCode: status,
        error: bodyError ?? errorName,
        message:
          typeof rawMessage === 'string' && rawMessage.length > 0
            ? rawMessage
            : errorName,
        ...base,
      };
    }

    return { statusCode: status, error: errorName, message: errorName, ...base };
  }
}
