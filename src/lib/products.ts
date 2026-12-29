import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Multi-field product search — name, description, product code, CAS
 * number, molecular formula, applications, and keywords, plus the parent
 * category name. Centralized here so both the instant-suggestions API
 * route and the full /products listing search the same way and can't
 * drift apart.
 */
function buildSearchWhere(query: string): Prisma.ProductWhereInput {
  const q = query.trim();
  if (!q) return {};

  return {
    OR: [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { productCode: { contains: q, mode: "insensitive" } },
      { casNumber: { contains: q, mode: "insensitive" } },
      { molecularFormula: { contains: q, mode: "insensitive" } },
      { applications: { contains: q, mode: "insensitive" } },
      { keywords: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ],
  };
}

export const SORT_OPTIONS = ["name-asc", "name-desc", "newest"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const SORT_LABEL: Record<SortOption, string> = {
  "name-asc": "Name (A–Z)",
  "name-desc": "Name (Z–A)",
  newest: "Newest first",
};

const ORDER_BY: Record<SortOption, Prisma.ProductOrderByWithRelationInput> = {
  "name-asc": { name: "asc" },
  "name-desc": { name: "desc" },
  newest: { createdAt: "desc" },
};

export function parseSort(sort: string | undefined): SortOption {
  return SORT_OPTIONS.includes(sort as SortOption) ? (sort as SortOption) : "name-asc";
}

export async function searchProducts(
  query: string,
  categorySlug?: string,
  limit = 24,
  sort: SortOption = "name-asc"
) {
  return prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      ...buildSearchWhere(query),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    include: { category: true, media: true },
    orderBy: ORDER_BY[sort],
    take: limit,
  });
}

export async function getFeaturedProducts(limit = 4) {
  return prisma.product.findMany({
    where: { status: "PUBLISHED" },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

// Specifications are entered admin-side as one "Label: value" line per fact
// (e.g. "Purity: ≥98% (HPLC)") -- parsed here so the detail page can render
// a proper spec table instead of a flat paragraph. Falls back gracefully to
// a plain line if a row doesn't follow that convention.
export function parseSpecLines(spec: string): { label: string; value: string }[] {
  return spec
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return { label: "", value: line };
      return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
    });
}

// Applications are entered as semicolon-separated phrases -- split into a
// tag list rather than left as a wall-of-text paragraph.
export function parseApplicationTags(applications: string): string[] {
  return applications
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4) {
  return prisma.product.findMany({
    where: { categoryId, status: "PUBLISHED", id: { not: excludeId } },
    include: { category: true },
    take: limit,
  });
}
