import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { AddToQuote } from "@/components/content/add-to-quote";
import { RequestSampleDialog } from "@/components/content/request-sample-dialog";
import { SaveProductButton } from "@/components/content/save-product-button";
import { HazardIcon } from "@/components/content/hazard-icons";
import { Reveal, RevealGroup, SlideReveal } from "@/components/motion/reveal";
import { PhoneIcon, MailIcon } from "@/components/content/icons";
import { siteUrl } from "@/lib/site";
import { getRelatedProducts, parseSpecLines, parseApplicationTags } from "@/lib/products";
import { HAZARD_LABEL, parseHazardCodes } from "@/lib/hazards";
import { getSetting, type CompanyOffices } from "@/lib/settings";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { detectCountry } from "@/lib/geo";

async function getProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true, media: true, downloads: true },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};

  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.description;
  const image = product.media.find((m) => m.type === "IMAGE");
  const url = `${siteUrl}/products/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      ...(image && { images: [{ url: image.url }] }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image && { images: [image.url] }),
    },
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    inquirySent?: string;
    inquiryError?: string;
    name?: string;
    company?: string;
    email?: string;
    phoneCountry?: string;
    phoneNumber?: string;
    message?: string;
  }>;
}) {
  const { slug } = await params;
  const searchParamsResolved = await searchParams;
  const { inquirySent, inquiryError, ...retryRaw } = searchParamsResolved;
  const retry = inquiryError ? retryRaw : undefined;
  const product = await getProduct(slug);
  if (!product) notFound();

  const image = product.media.find((m) => m.type === "IMAGE");
  const [relatedProducts, offices, customer, detectedCountry] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id),
    getSetting<CompanyOffices>("company.offices"),
    getCurrentCustomer(),
    detectCountry(),
  ]);
  const isSaved = customer
    ? Boolean(
        await prisma.savedProduct.findUnique({
          where: { customerId_productId: { customerId: customer.id, productId: product.id } },
        }),
      )
    : false;
  const hazards = parseHazardCodes(product.hazardPictograms);
  const office = offices?.offices[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: product.category.name,
    url: `${siteUrl}/products/${product.slug}`,
    ...(image && { image: image.url }),
  };

  // Matches the visible breadcrumb nav below (Products > Category > Product)
  // so search engines can render the same trail in results.
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Products", item: `${siteUrl}/products` },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category.name,
        item: `${siteUrl}/products?category=${product.category.slug}`,
      },
      { "@type": "ListItem", position: 3, name: product.name, item: `${siteUrl}/products/${product.slug}` },
    ],
  };

  return (
    <Container className="py-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Reveal>
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <span aria-hidden="true">&larr;</span> Back to Products
        </Link>

        <nav className="mt-2 text-xs text-ink-faint" aria-label="Breadcrumb">
          <Link href="/products" className="hover:text-primary">
            Products
          </Link>
          <span className="mx-1.5">/</span>
          <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary">
            {product.category.name}
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink-soft">{product.name}</span>
        </nav>
      </Reveal>

      {inquirySent && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Thanks — your request has been recorded. Our team will review it and follow up by email or phone.
        </p>
      )}
      {inquiryError && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          {inquiryError}
        </p>
      )}

      <div className="mt-4 grid gap-8 lg:grid-cols-[260px_1fr]">
        <SlideReveal direction="left">
          <div className="lg:sticky lg:top-24">
            {image ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface">
                <Image src={image.url} alt={product.name} fill className="object-cover" />
              </div>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed border-border-strong bg-bg text-sm text-ink-faint">
                No image yet
              </div>
            )}

            <div className="mt-4 rounded-lg border border-border bg-surface p-4">
              <AddToQuote productId={product.id} name={product.name} slug={product.slug} />
              <div className="mt-2.5 border-t border-border pt-2.5">
                <RequestSampleDialog
                  productId={product.id}
                  name={product.name}
                  casNumber={product.casNumber}
                  returnTo={`/products/${product.slug}`}
                  customer={
                    customer
                      ? { name: customer.name, email: customer.email, phone: customer.phone, company: customer.company }
                      : null
                  }
                  detectedCountry={detectedCountry}
                  retry={retry}
                />
              </div>
              <div className="mt-2.5 border-t border-border pt-2.5">
                <SaveProductButton
                  productId={product.id}
                  isSaved={isSaved}
                  isLoggedIn={Boolean(customer)}
                  returnTo={`/products/${product.slug}`}
                />
              </div>
            </div>
          </div>
        </SlideReveal>

        <SlideReveal direction="right" delay={0.08}>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
            {product.category.name}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">{product.name}</h1>

          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {product.productCode && (
              <div className="flex gap-1.5">
                <dt className="text-ink-faint">Product code</dt>
                <dd className="font-mono text-ink">{product.productCode}</dd>
              </div>
            )}
            {product.casNumber && (
              <div className="flex gap-1.5">
                <dt className="text-ink-faint">CAS</dt>
                <dd className="font-mono text-ink">{product.casNumber}</dd>
              </div>
            )}
            {product.molecularFormula && (
              <div className="flex gap-1.5">
                <dt className="text-ink-faint">Formula</dt>
                <dd className="font-mono text-ink">{product.molecularFormula}</dd>
              </div>
            )}
            {product.molecularWeight && (
              <div className="flex gap-1.5">
                <dt className="text-ink-faint">Weight</dt>
                <dd className="font-mono text-ink">{product.molecularWeight}</dd>
              </div>
            )}
          </dl>

          {(product.smiles || product.inchi) && (
            <div className="mt-2 flex flex-col gap-0.5 text-xs">
              {product.smiles && (
                <p className="flex flex-wrap gap-1.5">
                  <span className="shrink-0 text-ink-faint">SMILES</span>
                  <span className="break-all font-mono text-ink-soft">{product.smiles}</span>
                </p>
              )}
              {product.inchi && (
                <p className="flex flex-wrap gap-1.5">
                  <span className="shrink-0 text-ink-faint">InChI</span>
                  <span className="break-all font-mono text-ink-soft">{product.inchi}</span>
                </p>
              )}
            </div>
          )}

          {hazards.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {hazards.map((code) => (
                <div
                  key={code}
                  className="flex items-center gap-1.5 rounded-md border border-error/25 bg-error/5 px-2.5 py-1.5 text-xs font-medium text-error"
                >
                  <HazardIcon code={code} className="h-5 w-5 shrink-0" />
                  {HAZARD_LABEL[code]}
                </div>
              ))}
            </div>
          )}

          {office && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md border border-border bg-bg px-3 py-2 text-sm">
              <span className="text-ink-soft">Questions about this product?</span>
              {office.phone && (
                <a
                  href={`tel:${office.phone}`}
                  className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                >
                  <PhoneIcon className="h-4 w-4" /> {office.phone}
                </a>
              )}
              <a
                href={`mailto:${office.email}`}
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
              >
                <MailIcon className="h-4 w-4" /> {office.email}
              </a>
            </div>
          )}

          <p className="mt-5 text-base leading-relaxed text-ink-soft">{product.description}</p>

          {product.applications && (
            <div className="mt-5">
              <h2 className="text-sm font-semibold text-ink">Applications</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parseApplicationTags(product.applications).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-teal/25 bg-teal-soft px-2.5 py-1 text-xs font-medium text-teal"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(product.specifications || product.storageConditions) && (
            <div className="mt-5">
              <h2 className="text-sm font-semibold text-ink">Specifications</h2>
              <dl className="mt-2 divide-y divide-border rounded-md border border-border bg-surface text-sm">
                {product.storageConditions && (
                  <div className="flex gap-3 px-3 py-2">
                    <dt className="w-28 shrink-0 text-ink-faint">Storage</dt>
                    <dd className="text-ink">{product.storageConditions}</dd>
                  </div>
                )}
                {product.specifications &&
                  parseSpecLines(product.specifications).map((row, index) => (
                    <div key={index} className="flex gap-3 px-3 py-2">
                      {row.label ? (
                        <>
                          <dt className="w-28 shrink-0 text-ink-faint">{row.label}</dt>
                          <dd className="text-ink">{row.value}</dd>
                        </>
                      ) : (
                        <dd className="text-ink">{row.value}</dd>
                      )}
                    </div>
                  ))}
              </dl>
            </div>
          )}

          <p className="mt-4 text-right">
            <Link href="/products" className="text-sm font-medium text-primary hover:underline">
              Continue shopping &rarr;
            </Link>
          </p>

          {product.downloads.length > 0 && (
            <div className="mt-5">
              <h2 className="text-sm font-semibold text-ink">Documents</h2>
              <ul className="mt-2 flex flex-col gap-1.5">
                {product.downloads.map((doc) => (
                  <li key={doc.id}>
                    <a
                      href={doc.url}
                      className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm text-primary transition-colors hover:border-primary hover:bg-primary-soft"
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
                        <path
                          d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      {doc.label}
                      <span className="ml-auto font-mono text-[10px] uppercase tracking-wide text-ink-faint">
                        {doc.fileType}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </SlideReveal>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-14 border-t border-border pt-10">
          <Reveal>
            <h2 className="font-serif text-xl font-semibold text-ink">Related products</h2>
          </Reveal>
          <RevealGroup className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related, index) => (
              <SlideReveal key={related.id} direction={index % 2 === 0 ? "left" : "right"} delay={index * 0.06}>
                <Link
                  href={`/products/${related.slug}`}
                  className="group block h-full rounded-lg border border-border bg-surface p-5 transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                >
                  <span className="inline-block rounded-full bg-primary-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-primary">
                    {related.category.name}
                  </span>
                  <h3 className="mt-2.5 text-sm font-semibold text-ink group-hover:text-primary">
                    {related.name}
                  </h3>
                  {related.casNumber && (
                    <p className="mt-1 font-mono text-xs text-ink-faint">CAS {related.casNumber}</p>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    View details <span aria-hidden="true">&rarr;</span>
                  </span>
                </Link>
              </SlideReveal>
            ))}
          </RevealGroup>
        </div>
      )}
    </Container>
  );
}
