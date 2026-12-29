import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductForm } from "@/components/admin/product-form";
import { updateProduct } from "../../actions";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { media: true, downloads: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  const updateWithId = updateProduct.bind(null, id);
  const currentImageUrl = product.media.find((m) => m.type === "IMAGE")?.url;
  const currentThumbnailUrl = product.media.find((m) => m.type === "THUMBNAIL")?.url;
  const currentCoaUrl = product.downloads.find((d) => d.label === "Certificate of Analysis")?.url;
  const currentSdsUrl = product.downloads.find((d) => d.label === "Safety Data Sheet")?.url;

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Edit product</h1>
      <ProductForm
        categories={categories}
        defaults={product}
        currentImageUrl={currentImageUrl}
        currentThumbnailUrl={currentThumbnailUrl}
        currentCoaUrl={currentCoaUrl}
        currentSdsUrl={currentSdsUrl}
        action={updateWithId}
        error={error}
        submitLabel="Save changes"
      />
    </Container>
  );
}
