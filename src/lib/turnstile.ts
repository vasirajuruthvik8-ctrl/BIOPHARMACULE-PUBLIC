/**
 * Verifies a Cloudflare Turnstile token server-side. Until
 * TURNSTILE_SECRET_KEY is configured (Phase 8 dependency), this always
 * passes — logged so it's visible rather than silently unprotected forever.
 */
export async function verifyTurnstile(token: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    console.log("[turnstile:not-configured] Skipping bot-check verification");
    return true;
  }

  if (!token) return false;

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });

  const data = await res.json();
  return data.success === true;
}
