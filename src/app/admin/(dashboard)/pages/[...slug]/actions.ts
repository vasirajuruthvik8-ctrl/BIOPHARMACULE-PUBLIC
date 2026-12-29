"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getEditablePage, PAIR_SLOT_COUNT } from "@/lib/pages";
import type { Prisma } from "@/generated/prisma/client";

export async function updatePageContent(slug: string, formData: FormData) {
  const editable = getEditablePage(slug);
  if (!editable) {
    redirect("/admin/pages?error=Unknown+page");
  }

  const title = String(formData.get("title") || "").trim();
  if (!title) {
    redirect(`/admin/pages/${slug}?error=${encodeURIComponent("Title is required.")}`);
  }

  const content: Record<string, Prisma.InputJsonValue> = {};

  if (editable.fields.paragraphs) {
    content.paragraphs = String(formData.get("paragraphs") || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }

  if (editable.fields.subheading) {
    const subheading = String(formData.get("subheading") || "").trim();
    if (subheading) content.subheading = subheading;
  }

  if (editable.fields.list) {
    content.list = String(formData.get("list") || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }

  if (editable.fields.pairsKey) {
    const pairs: Array<{ title: string; body: string }> = [];
    for (let i = 0; i < PAIR_SLOT_COUNT; i++) {
      const pairTitle = String(formData.get(`pair-title-${i}`) || "").trim();
      const pairBody = String(formData.get(`pair-body-${i}`) || "").trim();
      if (pairTitle) pairs.push({ title: pairTitle, body: pairBody });
    }
    content[editable.fields.pairsKey] = pairs;
  }

  await prisma.page.update({
    where: { slug },
    data: { title, content },
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${slug}`);
  revalidatePath(`/${slug}`);

  redirect(`/admin/pages/${slug}?saved=1`);
}
