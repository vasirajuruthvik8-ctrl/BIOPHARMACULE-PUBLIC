import { parseWhen, getDateRange } from "@/lib/date-filters";
import type { Prisma } from "@/generated/prisma/client";

export const INQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "ORDERED", "RESOLVED", "CLOSED"] as const;

export type InquirySearchParams = {
  status?: string;
  when?: string;
  from?: string;
  to?: string;
  q?: string;
  company?: string;
};

// Shared between the admin Inquiries list and its CSV export, so "export"
// always means "export exactly what's currently on screen," not a separate
// query that could quietly drift out of sync with the visible filters.
export function buildInquiryWhere(params: InquirySearchParams): Prisma.InquiryWhereInput {
  const { status, when, q, company } = params;
  const validStatus = INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number]) ? status : undefined;
  const validWhen = parseWhen(when);
  const dateRange = getDateRange({ ...params, when: validWhen });

  const where: Prisma.InquiryWhereInput = {};
  if (validStatus) where.status = validStatus as (typeof INQUIRY_STATUSES)[number];
  if (dateRange) {
    where.createdAt = { ...(dateRange.gte ? { gte: dateRange.gte } : {}), ...(dateRange.lte ? { lte: dateRange.lte } : {}) };
  }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (company) {
    where.company = { contains: company, mode: "insensitive" };
  }

  return where;
}
