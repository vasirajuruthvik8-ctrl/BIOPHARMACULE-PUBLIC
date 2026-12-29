import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const configured = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

const ratelimit = configured
  ? new Ratelimit({
      redis: new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL!,
        token: process.env.UPSTASH_REDIS_REST_TOKEN!,
      }),
      limiter: Ratelimit.slidingWindow(5, "10 m"),
      prefix: "biopharmacule:inquiry",
    })
  : null;

/**
 * Returns true if the request should be allowed. Until Upstash is
 * configured (Phase 8 dependency), this always allows — logged so it's
 * visible in server logs rather than silently unlimited forever.
 */
export async function checkRateLimit(identifier: string): Promise<boolean> {
  if (!ratelimit) {
    console.log("[rate-limit:not-configured] Allowing request from", identifier);
    return true;
  }

  const { success } = await ratelimit.limit(identifier);
  return success;
}
