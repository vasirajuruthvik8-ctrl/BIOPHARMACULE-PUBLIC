import type { Role } from "@/generated/prisma/client";

export const ROLE_LABEL: Record<Role, string> = {
  OWNER: "Owner",
  CO_FOUNDER: "Co-founder",
  MANAGERIAL: "Managerial Admin",
  ADMIN: "Staff Admin",
};

// Owner and Co-founder decide pricing directly. Managerial and Staff Admin
// can draft a quote, but it needs one of those two to review it before it
// reaches the customer.
export function quoteNeedsApproval(role: Role | null | undefined): boolean {
  return role === "MANAGERIAL" || role === "ADMIN";
}
