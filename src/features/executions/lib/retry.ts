import { NonRetriableError } from "inngest";
import { toNonRetriableError } from "./ai-errors";

const BACKOFF_BASE_MS = 1000;

/**
 * Runs `fn`, retrying it up to `retries` times when it fails with a *retryable*
 * error (network, 429, 5xx, etc.). Permanent errors are classified via
 * `toNonRetriableError` and thrown immediately without retrying.
 *
 * `retries` is the number of *retries* (not attempts); a value of `0` runs
 * once and never retries.
 */
export async function withRetries<T>(
  fn: () => Promise<T>,
  retries: number,
): Promise<T> {
  const maxAttempts = Math.max(0, Math.floor(retries)) + 1;
  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const classified = toNonRetriableError(error);

      // Permanent errors stop retrying immediately.
      if (classified instanceof NonRetriableError) {
        throw classified;
      }

      lastError = classified;

      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) =>
          setTimeout(resolve, BACKOFF_BASE_MS * 2 ** attempt),
        );
      }
    }
  }

  throw lastError;
}
