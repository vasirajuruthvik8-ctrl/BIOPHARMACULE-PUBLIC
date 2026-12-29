import crypto from "node:crypto";

// Same shape as the password-reset tokens elsewhere in this codebase --
// unguessable, generated once at inquiry creation so the emailed "view your
// inquiry" link works for guests without an account.
export function generateGuestAccessToken(): string {
  return crypto.randomBytes(24).toString("hex");
}
