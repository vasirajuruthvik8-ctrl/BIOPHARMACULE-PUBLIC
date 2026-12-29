import { prisma } from "@/lib/prisma";

/**
 * Maps each email that has submitted at least one inquiry with a company
 * name to the distinct set of company names it's used. An email with more
 * than one distinct company is a signal worth a human look -- could be a
 * legitimate broker/distributor placing inquiries for different clients, or
 * someone testing under different identities. Not auto-blocked; surfaced to
 * admins to judge case by case.
 */
export async function getCompaniesByEmail(): Promise<Map<string, Set<string>>> {
  const rows = await prisma.inquiry.findMany({
    where: { company: { not: null } },
    select: { email: true, company: true },
  });

  const map = new Map<string, Set<string>>();
  for (const row of rows) {
    if (!row.company) continue;
    const set = map.get(row.email) ?? new Set<string>();
    set.add(row.company);
    map.set(row.email, set);
  }
  return map;
}

export function hasCompanyConflict(email: string, companiesByEmail: Map<string, Set<string>>): boolean {
  return (companiesByEmail.get(email)?.size ?? 0) > 1;
}
