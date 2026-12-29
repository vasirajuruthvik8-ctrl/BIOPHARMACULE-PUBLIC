import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ProductForm } from "@/components/admin/product-form";
import { createProduct } from "../actions";

export const metadata: Metadata = { title: "New Product" };

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">New product</h1>
      <ProductForm categories={categories} action={createProduct} error={error} submitLabel="Create product" />
    </Container>
  );
}
