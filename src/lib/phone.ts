import { COUNTRIES, DEFAULT_COUNTRY_DIAL_CODE } from "@/lib/countries";

const DIAL_CODES = new Set(COUNTRIES.map((c) => c.dialCode));

// Every phone-collecting form submits a country dial code and a local number
// as two separate fields (phoneCountry / phoneNumber) -- this combines them
// into the single string actually stored/validated, e.g. "+91 9876543210".
export function combinePhone(dialCode: string, number: string): string {
  const trimmedNumber = number.trim();
  if (!trimmedNumber) return "";
  const code = DIAL_CODES.has(dialCode) ? dialCode : DEFAULT_COUNTRY_DIAL_CODE;
  return `${code} ${trimmedNumber}`;
}

// Reverses combinePhone, for pre-filling the two fields from a stored value
// (e.g. a customer's existing phone on the profile-edit form).
export function splitPhone(value: string | null | undefined): { dialCode: string; number: string } {
  if (!value) return { dialCode: DEFAULT_COUNTRY_DIAL_CODE, number: "" };
  const match = value.match(/^(\+\d{1,4})\s?(.*)$/);
  if (match) return { dialCode: match[1], number: match[2] };
  return { dialCode: DEFAULT_COUNTRY_DIAL_CODE, number: value };
}

// Matches the combinePhone output shape: a known-format dial code, a space,
// then a locally-formatted number.
export const PHONE_REGEX = /^\+\d{1,4}\s[0-9()\-\s]{4,17}$/;
