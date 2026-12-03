import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

import type { NextFunction, Request, Response } from 'express';

const requestIds = new WeakMap<object, string>();
const activeRequestId = new AsyncLocalStorage<string>();

/** Create request identity on the server; never adopt a caller's request ID. */
export function requestCorrelationMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  requestIds.set(request, requestId);
  response.setHeader('X-Request-ID', requestId);
  activeRequestId.run(requestId, next);
}

export function requestIdFor(request: object): string {
  let requestId = requestIds.get(request);
  if (!requestId) {
    requestId = randomUUID();
    requestIds.set(request, requestId);
  }
  return requestId;
}

export function currentRequestId(): string | undefined {
  return activeRequestId.getStore();
}
