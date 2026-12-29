/**
 * Thin email-sending seam. Until RESEND_API_KEY is configured, this logs the
 * intended email server-side instead of failing — so callers work end-to-end
 * before Resend is wired in.
 *
 * Also never throws on a failed send (bad/unverified domain, Resend outage,
 * rate limit, etc.) -- it logs the failure and returns instead. An email
 * notification is best-effort on top of whatever the caller already did
 * (an inquiry saved to the database, a password reset token issued); a
 * transient email problem should never crash that already-successful action
 * and take down the page for the visitor. Check server logs if a
 * notification seems to be missing.
 */
export async function sendEmail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log("[email:not-configured] Would send email:", opts);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "BioPharmacule <no-reply@biopharmacule.com>",
        to: opts.to,
        subject: opts.subject,
        text: opts.text,
        ...(opts.replyTo && { reply_to: opts.replyTo }),
      }),
    });

    if (!res.ok) {
      console.error(`[email:send-failed] ${res.status} ${await res.text()}`, opts);
    }
  } catch (err) {
    console.error("[email:send-failed] Network or unexpected error:", err, opts);
  }
}
