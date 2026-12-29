import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { deleteArticle } from "./actions";

export const metadata: Metadata = { title: "Resources" };

export default async function AdminResourcesPage() {
  const articles = await prisma.article.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <Container className="py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold text-ink">Resources</h1>
        <ButtonLink href="/admin/resources/new" variant="primary">
          Add article
        </ButtonLink>
      </div>
      <p className="mt-1 text-sm text-ink-soft">Articles shown on the public Resources page once published.</p>

      {articles.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
          <p className="text-sm text-ink-soft">No articles yet.</p>
          <ButtonLink href="/admin/resources/new" variant="secondary" className="mt-4">
            Write your first article
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-faint">
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">{article.title}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={article.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/resources/${article.id}/edit`} className="text-primary hover:underline">
                        Edit
                      </Link>
                      <form action={deleteArticle.bind(null, article.id)}>
                        <ConfirmSubmit
                          message={`Delete "${article.title}"? This can't be undone.`}
                          className="text-error hover:underline"
                        >
                          Delete
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
