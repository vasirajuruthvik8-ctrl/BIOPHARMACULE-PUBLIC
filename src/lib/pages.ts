import { prisma } from "@/lib/prisma";

type PageContent = {
  paragraphs?: string[];
  subheading?: string;
  list?: string[];
  values?: Array<{ title: string; body: string }>;
  capabilities?: Array<{ title: string; body: string }>;
  sections?: Array<{ title: string; body: string }>;
};

export async function getPage(slug: string) {
  const page = await prisma.page.findUnique({ where: { slug } });
  if (!page) return null;
  return {
    slug: page.slug,
    title: page.title,
    content: page.content as PageContent,
  };
}

// Which body copy fields a given static page's content has, driving the
// admin editor form for it. Kept as a fixed map (rather than introspecting
// content at runtime) so the edit form's shape is predictable even for an
// empty/blank page.
export type PageFieldConfig = {
  paragraphs?: boolean;
  pairsKey?: "values" | "capabilities" | "sections";
  pairsLabel?: string;
  subheading?: boolean;
  list?: boolean;
};

export const EDITABLE_PAGES: Array<{ slug: string; label: string; fields: PageFieldConfig }> = [
  { slug: "privacy-policy", label: "Privacy Policy", fields: { paragraphs: true } },
  { slug: "terms", label: "Terms & Conditions", fields: { paragraphs: true } },
  { slug: "about/profile", label: "About — Profile", fields: { paragraphs: true } },
  {
    slug: "about/core-values",
    label: "About — Core Values",
    fields: { pairsKey: "values", pairsLabel: "Value" },
  },
  {
    slug: "about/core-capabilities",
    label: "About — Core Capabilities",
    fields: { pairsKey: "capabilities", pairsLabel: "Capability" },
  },
  {
    slug: "services/research-development",
    label: "Services — Research & Development",
    fields: { paragraphs: true, pairsKey: "sections", pairsLabel: "Section" },
  },
  {
    slug: "services/facilities",
    label: "Services — Facilities",
    fields: { paragraphs: true, subheading: true, list: true },
  },
  {
    slug: "services/cro-cmo",
    label: "Services — CRO & CMO",
    fields: { paragraphs: true, pairsKey: "sections", pairsLabel: "Section" },
  },
  {
    slug: "services/project-management",
    label: "Services — Project Management",
    fields: { paragraphs: true, pairsKey: "sections", pairsLabel: "Section" },
  },
];

export function getEditablePage(slug: string) {
  return EDITABLE_PAGES.find((p) => p.slug === slug) ?? null;
}

// Fixed upper bound on title/body pairs (values, capabilities, sections) the
// admin editor renders and accepts per page -- generous enough that adding a
// new point never requires a code change.
export const PAIR_SLOT_COUNT = 12;
