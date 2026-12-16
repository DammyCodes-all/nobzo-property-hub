import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface PaginatedResult {
  data: unknown[];
  meta: Record<string, unknown>;
}

function isPaginatedResult(value: unknown): value is PaginatedResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'meta' in value
  );
}

/**
 * Wraps successful handler results in the `{ data: ... }` envelope.
 * Already-paginated results ({ data, meta }) pass through untouched,
 * and `undefined` (204 No Content) stays undefined.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((value: unknown) => {
        if (value === undefined) return undefined;
        if (isPaginatedResult(value)) return value;
        if (
          typeof value === 'object' &&
          value !== null &&
          'data' in value &&
          Object.keys(value).length === 1
        ) {
          return value;
        }
        return { data: value };
      }),
    );
  }
}
