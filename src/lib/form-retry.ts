// Carries every raw submitted field value back through a validation-error
// redirect via query params, so a rejected form can pre-fill exactly what
// was typed instead of forcing a full retype. Each field is only included
// if present and non-empty in the original submission. Used anywhere a
// server action redirects on validation failure with more than a field or
// two -- losing a half-filled inquiry or a product edit to one bad field is
// a real cost, not just a papercut.
export function buildRetryParams(
  formData: FormData,
  fields: readonly string[],
  extra: Record<string, string> = {},
): URLSearchParams {
  const params = new URLSearchParams(extra);
  for (const field of fields) {
    const value = formData.get(field);
    if (typeof value === "string" && value) params.set(field, value);
  }
  return params;
}
