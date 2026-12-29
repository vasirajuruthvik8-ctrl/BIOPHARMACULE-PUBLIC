const HONEYPOT_FIELD = "url";

export function isHoneypotFilled(formData: FormData): boolean {
  return !!formData.get(HONEYPOT_FIELD);
}
