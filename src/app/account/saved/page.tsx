import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { Container } from "@/components/ui/container";
import { MoleculeIcon } from "@/components/content/icons";
import { toggleSavedProduct } from "./actions";

export const metadata: Metadata = { title: "Saved Products" };

export default async function SavedProductsPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const saved = await prisma.savedProduct.findMany({
    where: { customerId: customer.id },
    orderBy: { createdAt: "desc" },
    include: { product: { include: { media: true, category: true } } },
  });

  return (
    <Container className="py-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Account</p>
      <h1 className="mt-1 font-serif text-2xl font-semibold text-ink">
        Saved products <span className="text-base font-normal text-ink-faint">({saved.length})</span>
      </h1>

      {saved.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
          <p className="text-sm text-ink-soft">
            Nothing saved yet — tap &ldquo;Save for later&rdquo; on any product to keep track of it here.
          </p>
          <Link href="/products" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            Browse products →
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map(({ product }) => {
            const thumbnail =
              product.media.find((m) => m.type === "THUMBNAIL") ?? product.media.find((m) => m.type === "IMAGE");
            const unsave = toggleSavedProduct.bind(null, product.id, "/account/saved");

            return (
              <div key={product.id} className="overflow-hidden rounded-lg border border-border bg-surface">
                <div className="relative aspect-[4/3] bg-bg">
                  {thumbnail ? (
                    <Image src={thumbnail.url} alt={product.name} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-ink-faint/40">
                      <MoleculeIcon />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-primary">{product.category.name}</p>
                  <Link href={`/products/${product.slug}`} className="mt-1 block font-medium text-ink hover:text-primary">
                    {product.name}
                  </Link>
                  <form action={unsave} className="mt-3">
                    <button type="submit" className="text-xs font-medium text-ink-soft hover:text-error">
                      Remove
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
