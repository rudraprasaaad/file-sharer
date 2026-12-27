import type { Context, MiddlewareHandler } from "hono";
import { RateLimitedError } from "../domain/errors";
import type { AppEnv } from "./app-env";

export interface RateLimitRule {
  readonly limit: number;
  readonly windowMs: number;
}

export class FixedWindowLimiter {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();
  private nextSweepAt = 0;

  constructor(
    private readonly rule: RateLimitRule,
    private readonly now: () => number = Date.now,
  ) {}

  hit(key: string): number {
    const now = this.now();
    if (now >= this.nextSweepAt) {
      this.nextSweepAt = now + this.rule.windowMs;
      this.sweep(now);
    }

    const window = this.windows.get(key);
    if (window === undefined || window.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + this.rule.windowMs });
      return 0;
    }

    window.count += 1;
    if (window.count <= this.rule.limit) return 0;
    return Math.max(1, Math.ceil((window.resetAt - now) / 1000));
  }

  sweep(now = this.now()): void {
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
  }
}

export type ClientIpResolver = (c: Context<AppEnv>) => string;

export function rateLimit(
  limiter: FixedWindowLimiter,
  clientIp: ClientIpResolver,
): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const retryAfter = limiter.hit(clientIp(c));
    if (retryAfter > 0) throw new RateLimitedError(retryAfter);
    await next();
  };
}
