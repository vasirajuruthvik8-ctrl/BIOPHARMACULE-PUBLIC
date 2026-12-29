"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { customerProfileSchema } from "@/lib/validations/customer";
import { combinePhone } from "@/lib/phone";

export async function updateCustomerProfile(formData: FormData) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`customer-profile:${identifier}`);
  if (!allowed) {
    redirect("/account/profile?error=" + encodeURIComponent("Too many requests — try again shortly."));
  }

  const parsed = customerProfileSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    company: formData.get("company"),
    phone: combinePhone(String(formData.get("phoneCountry") || ""), String(formData.get("phoneNumber") || "")),
  });

  if (!parsed.success) {
    redirect("/account/profile?error=" + encodeURIComponent(parsed.error.issues[0].message));
  }

  const { name, email, phone } = parsed.data;
  const company = parsed.data.company || "";
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  if (email !== customer.email) {
    const existing = await prisma.customer.findUnique({ where: { email } });
    if (existing) {
      redirect("/account/profile?error=" + encodeURIComponent("An account with that email already exists."));
    }
  }

  if (phone && phone !== customer.phone) {
    const existingPhone = await prisma.customer.findUnique({ where: { phone } });
    if (existingPhone) {
      redirect("/account/profile?error=" + encodeURIComponent("An account with that phone number already exists."));
    }
  }

  const data: { name: string; email: string; company: string | null; phone: string | null; passwordHash?: string } = {
    name,
    email,
    company: company || null,
    phone: phone || null,
  };

  if (newPassword) {
    const currentValid = await bcrypt.compare(currentPassword, customer.passwordHash);
    if (!currentValid) {
      redirect("/account/profile?error=" + encodeURIComponent("Current password is incorrect."));
    }
    if (newPassword.length < 8) {
      redirect("/account/profile?error=" + encodeURIComponent("New password must be at least 8 characters."));
    }
    data.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  await prisma.customer.update({ where: { id: customer.id }, data });

  revalidatePath("/account/profile");
  revalidatePath("/account");
  redirect("/account/profile?saved=1");
}
