import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateCategory } from "../../actions";

export const metadata: Metadata = { title: "Edit Category" };

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  const updateWithId = updateCategory.bind(null, id);

  return (
    <Container className="max-w-lg py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Edit category</h1>

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}

      <form action={updateWithId} className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required defaultValue={category.name} />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" required pattern="[a-z0-9-]+" defaultValue={category.slug} className="font-mono" />
        </div>
        <SubmitButton pendingText="Saving…" className="mt-2 w-fit">
          Save changes
        </SubmitButton>
      </form>
    </Container>
  );
}
