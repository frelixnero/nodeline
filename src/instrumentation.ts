import * as Sentry from '@sentry/nextjs';

export async function register() {
  // Skip Sentry initialization in development to avoid per-request overhead
  // (100% tracing, console logging, and AI input/output recording).
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('../sentry.server.config');
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('../sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
