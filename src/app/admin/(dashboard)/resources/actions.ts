"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { articleSchema } from "@/lib/validations/article";

function parseForm(formData: FormData) {
  return articleSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    body: formData.get("body"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    status: formData.get("status"),
  });
}

function cleanOptional(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

export async function createArticle(formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    redirect(`/admin/resources/new?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const { excerpt, seoTitle, seoDescription, status, ...rest } = parsed.data;

  await prisma.article.create({
    data: {
      ...rest,
      status,
      excerpt: cleanOptional(excerpt),
      seoTitle: cleanOptional(seoTitle),
      seoDescription: cleanOptional(seoDescription),
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  revalidatePath("/admin/resources");
  revalidatePath("/resources");
  redirect("/admin/resources");
}

export async function updateArticle(id: string, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    redirect(`/admin/resources/${id}/edit?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const { excerpt, seoTitle, seoDescription, status, ...rest } = parsed.data;
  const existing = await prisma.article.findUnique({ where: { id } });

  const article = await prisma.article.update({
    where: { id },
    data: {
      ...rest,
      status,
      excerpt: cleanOptional(excerpt),
      seoTitle: cleanOptional(seoTitle),
      seoDescription: cleanOptional(seoDescription),
      // Stamped the first time an article goes live, left alone on later
      // edits so it keeps reflecting when it originally published.
      publishedAt: status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null,
    },
  });

  revalidatePath("/admin/resources");
  revalidatePath("/resources");
  revalidatePath(`/resources/${article.slug}`);
  redirect("/admin/resources");
}

export async function deleteArticle(id: string) {
  await prisma.article.delete({ where: { id } });
  revalidatePath("/admin/resources");
  revalidatePath("/resources");
}
