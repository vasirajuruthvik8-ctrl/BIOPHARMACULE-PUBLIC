import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { prisma } from "@/lib/prisma";

const routes = [
  { path: "/", priority: 1.0, changeFrequency: "monthly" as const },
  { path: "/about/profile", priority: 0.7, changeFrequency: "yearly" as const },
  { path: "/about/core-values", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/about/core-capabilities", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/services/research-development", priority: 0.7, changeFrequency: "yearly" as const },
  { path: "/services/facilities", priority: 0.7, changeFrequency: "yearly" as const },
  { path: "/services/cro-cmo", priority: 0.7, changeFrequency: "yearly" as const },
  { path: "/services/project-management", priority: 0.7, changeFrequency: "yearly" as const },
  { path: "/products", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" as const },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const [products, articles] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...routes.map((route) => ({
      url: `${siteUrl}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    // /resources itself only makes the sitemap once there's at least one
    // published article -- an indexed page with nothing on it isn't useful
    // to search engines, and this way it starts appearing automatically the
    // moment real content exists, no manual re-adding needed later.
    ...(articles.length > 0
      ? [{ url: `${siteUrl}/resources`, lastModified, changeFrequency: "weekly" as const, priority: 0.6 }]
      : []),
    ...articles.map((article) => ({
      url: `${siteUrl}/resources/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
