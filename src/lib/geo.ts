import { headers } from "next/headers";

// Vercel sets this header at the edge from the request's source IP -- no
// external geolocation API needed. Falls back to null off Vercel (local dev)
// or if detection fails, in which case the country field just defaults to
// unselected rather than guessing.
export async function detectCountry(): Promise<string | null> {
  const h = await headers();
  const code = h.get("x-vercel-ip-country");
  if (!code) return null;

  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? null;
  } catch {
    return null;
  }
}
