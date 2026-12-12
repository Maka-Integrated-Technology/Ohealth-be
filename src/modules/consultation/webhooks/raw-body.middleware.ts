import { IncomingMessage, ServerResponse } from 'http';

/** LiveKit webhooks are small JSON documents; anything larger is refused. */
export const WEBHOOK_MAX_BODY_BYTES = 64 * 1024;

type RawBodyRequest = IncomingMessage & { body?: unknown; _body?: boolean };

/**
 * Captures the exact request bytes as a Buffer on `req.body` for the routes
 * it is applied to, because the webhook signature covers the raw body. It is
 * bound to the LiveKit webhook route only; every other route keeps Nest's
 * default JSON and urlencoded parsing.
 *
 * LiveKit posts `application/webhook+json`, which the global JSON parser does
 * not consume. If a global parser has already read the stream (`_body`), the
 * original bytes are gone and the body is left as is, so verification fails
 * closed.
 */
export function rawBodyMiddleware(
  req: RawBodyRequest,
  res: ServerResponse,
  next: (error?: unknown) => void,
): void {
  if (req._body || Buffer.isBuffer(req.body)) {
    next();
    return;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  let done = false;
  const finish = (error?: unknown) => {
    if (done) return;
    done = true;
    next(error);
  };
  req.on('data', (chunk: Buffer) => {
    size += chunk.length;
    if (size > WEBHOOK_MAX_BODY_BYTES) {
      res.statusCode = 413;
      res.end();
      req.destroy();
      done = true;
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => {
    req.body = Buffer.concat(chunks);
    req._body = true;
    finish();
  });
  req.on('error', finish);
}
