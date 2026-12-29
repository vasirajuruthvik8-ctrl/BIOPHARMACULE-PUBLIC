import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ArticleForm } from "@/components/admin/article-form";
import { createArticle } from "../actions";

export const metadata: Metadata = { title: "New Article" };

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">New article</h1>

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <ArticleForm action={createArticle} submitLabel="Create article" />
    </Container>
  );
}
