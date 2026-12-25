import type { NextFunction, Request, Response } from "express";

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  now?: () => number;
}

interface Counter {
  count: number;
  resetAt: number;
}

export function createRateLimiter({
  windowMs,
  max,
  message = "Too many attempts. Please try again later.",
  now = Date.now,
}: RateLimitOptions) {
  const counters = new Map<string, Counter>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const timestamp = now();
    const key = `${req.baseUrl}${req.path}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    let counter = counters.get(key);

    if (!counter || counter.resetAt <= timestamp) {
      counter = { count: 0, resetAt: timestamp + windowMs };
      counters.set(key, counter);
    }

    if (counter.count >= max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((counter.resetAt - timestamp) / 1000));
      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({ error: message });
      return;
    }

    counter.count += 1;
    if (counters.size > 10_000) {
      for (const [entryKey, entry] of counters) {
        if (entry.resetAt <= timestamp) counters.delete(entryKey);
      }
    }
    next();
  };
}

export const loginRateLimit = createRateLimiter({ windowMs: 15 * 60_000, max: 10 });
export const signupRateLimit = createRateLimiter({ windowMs: 60 * 60_000, max: 5 });
