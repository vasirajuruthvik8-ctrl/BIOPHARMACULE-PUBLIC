import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { prisma } from "@/lib/prisma";
import { ArticleForm } from "@/components/admin/article-form";
import { updateArticle } from "../../actions";

export const metadata: Metadata = { title: "Edit Article" };

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) notFound();

  const action = updateArticle.bind(null, id);

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Edit article</h1>

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <ArticleForm action={action} defaults={article} submitLabel="Save changes" />
    </Container>
  );
}
