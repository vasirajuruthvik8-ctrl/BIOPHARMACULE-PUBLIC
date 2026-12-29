"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { CompanyOffices } from "@/lib/settings";

export async function updateOffices(formData: FormData) {
  const countries = ["India"] as const;

  const offices: CompanyOffices["offices"] = countries.map((country) => ({
    country,
    name: String(formData.get(`${country}-name`) || ""),
    addressLines: String(formData.get(`${country}-address`) || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    phone: String(formData.get(`${country}-phone`) || "") || undefined,
    mobile: String(formData.get(`${country}-mobile`) || "") || undefined,
    email: String(formData.get(`${country}-email`) || ""),
    website: String(formData.get(`${country}-website`) || ""),
  }));

  await prisma.setting.upsert({
    where: { key: "company.offices" },
    update: { value: { offices } },
    create: { key: "company.offices", value: { offices } },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/contact");
}
