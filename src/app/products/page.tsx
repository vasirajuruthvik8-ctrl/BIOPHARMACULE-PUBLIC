import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ColorBand } from "@/components/content/color-band";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { ProductSearchBar } from "@/components/content/product-search-bar";
import { FilterDropdown, FilterDropdownItem } from "@/components/ui/filter-dropdown";
import { MoleculeIcon } from "@/components/content/icons";
import { searchProducts, parseSort, SORT_OPTIONS, SORT_LABEL } from "@/lib/products";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Search BioPharmacule's specialty chemicals and pharmaceutical intermediates by name, CAS number, molecular formula, product code, or category.",
};

type SearchParams = {
  category?: string;
  q?: string;
  sort?: string;
};

function buildHref(current: SearchParams, overrides: Partial<SearchParams>) {
  const next = { ...current, ...overrides };
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.q) params.set("q", next.q);
  if (next.sort) params.set("sort", next.sort);
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const { category: categorySlug, q } = params;
  const sort = parseSort(params.sort);

  const [categories, products, totalPublished, categoryCounts] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    searchProducts(q ?? "", categorySlug, 60, sort),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.groupBy({ by: ["categoryId"], where: { status: "PUBLISHED" }, _count: true }),
  ]);

  const countByCategory = new Map(categoryCounts.map((c) => [c.categoryId, c._count]));
  // Categories with no published products yet would just be dead ends in the
  // filter list -- they reappear here automatically once they have products.
  const visibleCategories = categories.filter((c) => (countByCategory.get(c.id) ?? 0) > 0);
  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Products", item: `${siteUrl}/products` },
      ...(activeCategory
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: activeCategory.name,
              item: `${siteUrl}/products?category=${activeCategory.slug}`,
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ColorBand tone="primary" className="pb-6 pt-6 sm:pb-7 sm:pt-7">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Products
            </h1>
            <div className="flex gap-6 pb-1 font-mono text-sm text-white/70">
              <span>
                <span className="text-white">{totalPublished}</span> products
              </span>
              <span>
                <span className="text-white">{visibleCategories.length}</span> categories
              </span>
            </div>
          </Reveal>
        </Container>
      </ColorBand>

      <div className="sticky top-16 z-20 border-b border-border-strong bg-bg/95 py-3 backdrop-blur md:top-[4.75rem]">
        <Container className="flex items-center gap-3">
          <div className="flex-1">
            <Suspense fallback={null}>
              <ProductSearchBar />
            </Suspense>
          </div>
          <FilterDropdown label={`Sort: ${SORT_LABEL[sort]}`} active={sort !== "name-asc"}>
            {SORT_OPTIONS.map((option) => (
              <FilterDropdownItem key={option} href={buildHref(params, { sort: option })} active={sort === option}>
                {SORT_LABEL[option]}
              </FilterDropdownItem>
            ))}
          </FilterDropdown>
        </Container>
      </div>

      <Container className="pb-10 pt-4">
        {/* Mobile/tablet: horizontal scrolling chip row instead of a long vertical list pushing products below the fold */}
        <nav
          className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:hidden"
          aria-label="Categories"
        >
          <Link
            href={buildHref(params, { category: undefined })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
              !categorySlug
                ? "border-primary bg-primary-soft font-medium text-primary"
                : "border-border text-ink-soft hover:border-primary hover:text-primary"
            }`}
          >
            All products
          </Link>
          {visibleCategories.map((c) => (
            <Link
              key={c.id}
              href={buildHref(params, { category: c.slug })}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                categorySlug === c.slug
                  ? "border-primary bg-primary-soft font-medium text-primary"
                  : "border-border text-ink-soft hover:border-primary hover:text-primary"
              }`}
            >
              {c.name}
              <span className="ml-1.5 text-ink-faint">{countByCategory.get(c.id) ?? 0}</span>
            </Link>
          ))}
        </nav>

        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-40 max-h-[calc(100vh-11rem)] overflow-y-auto pr-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Categories</p>
              <nav className="mt-3 flex flex-col gap-0.5" aria-label="Categories">
                <Link
                  href={buildHref(params, { category: undefined })}
                  className={`group relative rounded-md px-2.5 py-1.5 text-sm transition-all ${
                    !categorySlug
                      ? "bg-primary-soft font-medium text-primary"
                      : "text-ink-soft hover:translate-x-0.5 hover:bg-bg"
                  }`}
                >
                  All products
                </Link>
                {visibleCategories.map((c) => (
                  <Link
                    key={c.id}
                    href={buildHref(params, { category: c.slug })}
                    className={`group relative flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-all ${
                      categorySlug === c.slug
                        ? "bg-primary-soft font-medium text-primary"
                        : "text-ink-soft hover:translate-x-0.5 hover:bg-bg"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono text-xs text-ink-faint">{countByCategory.get(c.id) ?? 0}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="text-sm text-ink-soft">
                {q ? (
                  <>
                    {products.length} result{products.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;
                  </>
                ) : (
                  <>
                    {products.length} product{products.length === 1 ? "" : "s"}
                  </>
                )}
              </p>
              {activeCategory && (
                <Link
                  href={buildHref(params, { category: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary hover:border-primary"
                >
                  Filtering by: {activeCategory.name}
                  <span aria-hidden="true">&times;</span>
                </Link>
              )}
            </div>

            {products.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
                <p className="text-sm text-ink-soft">
                  {q
                    ? "No products match that search — try a different name, CAS number, or keyword."
                    : "No products published in this category yet — check back soon, or browse another category."}
                </p>
              </div>
            ) : (
              <RevealGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product, index) => {
                  // A separate thumbnail can be set for the listing grid;
                  // falls back to the main product image if none was uploaded.
                  const image =
                    product.media.find((m) => m.type === "THUMBNAIL") ??
                    product.media.find((m) => m.type === "IMAGE");
                  return (
                    <SlideReveal
                      key={product.id}
                      direction={index % 2 === 0 ? "left" : "right"}
                      delay={(index % 6) * 0.05}
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        className="group block h-full overflow-hidden rounded-lg border border-border bg-surface transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                      >
                        <div className="relative aspect-[4/3] bg-bg">
                          {image ? (
                            <Image
                              src={image.url}
                              alt={product.name}
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <MoleculeIcon className="h-8 w-8 text-ink-faint/40" />
                            </div>
                          )}
                        </div>
                        <div className="p-5">
                          <span className="inline-block rounded-full bg-primary-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-primary">
                            {product.category.name}
                          </span>
                          <h2 className="mt-2.5 text-base font-semibold text-ink group-hover:text-primary">
                            {product.name}
                          </h2>
                          {(product.casNumber || product.molecularFormula) && (
                            <p className="mt-1 font-mono text-xs text-ink-faint">
                              {product.casNumber && <>CAS {product.casNumber}</>}
                              {product.casNumber && product.molecularFormula && " · "}
                              {product.molecularFormula}
                            </p>
                          )}
                          <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{product.description}</p>
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                            View details <span aria-hidden="true">&rarr;</span>
                          </span>
                        </div>
                      </Link>
                    </SlideReveal>
                  );
                })}
              </RevealGroup>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
