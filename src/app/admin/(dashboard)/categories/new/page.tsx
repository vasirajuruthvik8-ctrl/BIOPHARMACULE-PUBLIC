import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createCategory } from "../actions";

export const metadata: Metadata = { title: "New Category" };

export default async function NewCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <Container className="max-w-lg py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">New category</h1>

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}

      <form action={createCategory} className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" required pattern="[a-z0-9-]+" placeholder="e.g. boronic-acids" className="font-mono" />
        </div>
        <SubmitButton pendingText="Creating…" className="mt-2 w-fit">
          Create category
        </SubmitButton>
      </form>
    </Container>
  );
}
