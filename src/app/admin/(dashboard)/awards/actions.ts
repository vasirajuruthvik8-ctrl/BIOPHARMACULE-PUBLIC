"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { uploadFile } from "@/lib/storage";
import { getSetting, type CompanyAwards } from "@/lib/settings";

// Certificate files are optional and only replaced when a new one is
// uploaded for that slot -- otherwise the existing fileUrl carries over, same
// "leave blank, add or replace later" pattern as product image/document
// uploads.
export async function updateAwards(formData: FormData) {
  const current = await getSetting<CompanyAwards>("company.awards");

  const awards: CompanyAwards["awards"] = [];

  for (let i = 0; i < 20; i++) {
    const name = String(formData.get(`award${i}-name`) || "").trim();
    if (!name) continue;

    const issuingBody = String(formData.get(`award${i}-issuingBody`) || "").trim() || undefined;
    const year = String(formData.get(`award${i}-year`) || "").trim() || undefined;
    const file = formData.get(`award${i}-file`) as File | null;

    const uploaded = await uploadFile(file);
    const fileUrl = uploaded?.url ?? current?.awards[i]?.fileUrl;

    awards.push({ name, issuingBody, year, fileUrl });
  }

  await prisma.setting.upsert({
    where: { key: "company.awards" },
    update: { value: { awards } },
    create: { key: "company.awards", value: { awards } },
  });

  revalidatePath("/admin/awards");
  revalidatePath("/about/profile");
}
