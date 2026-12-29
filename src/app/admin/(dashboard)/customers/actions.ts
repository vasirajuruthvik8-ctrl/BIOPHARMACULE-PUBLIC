"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/customer-auth";
import { requireOwner, requireManagerOrOwner, verifyOwnPassword } from "@/lib/require-owner";
import { logAudit } from "@/lib/audit";
import { customerSignupSchema } from "@/lib/validations/customer";

export async function createCustomerByAdmin(formData: FormData) {
  const me = await requireManagerOrOwner();

  const currentPassword = String(formData.get("currentPassword") || "");
  const confirmed = await verifyOwnPassword(me.id, currentPassword);
  if (!confirmed) {
    redirect(`/admin/customers/new?error=${encodeURIComponent("Incorrect password -- account not created.")}`);
  }

  const parsed = customerSignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    company: formData.get("company"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    redirect(`/admin/customers/new?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const existing = await prisma.customer.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    redirect(`/admin/customers/new?error=${encodeURIComponent("A customer with that email already exists.")}`);
  }

  if (parsed.data.phone) {
    const existingPhone = await prisma.customer.findUnique({ where: { phone: parsed.data.phone } });
    if (existingPhone) {
      redirect(
        `/admin/customers/new?error=${encodeURIComponent("A customer with that phone number already exists.")}`
      );
    }
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.customer.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      company: parsed.data.company || null,
      phone: parsed.data.phone || null,
    },
  });

  await logAudit(me, "Created Customer account", parsed.data.email);

  revalidatePath("/admin/customers");
  redirect("/admin/customers?added=1");
}

// Customer removal is Owner-only, unlike every other account-management
// action here -- deliberately narrower than create, so a Co-founder or
// Managerial Admin can onboard a customer but never unilaterally remove one.
export async function deleteCustomer(customerId: string, formData: FormData) {
  const me = await requireOwner();

  const currentPassword = String(formData.get("currentPassword") || "");
  const confirmed = await verifyOwnPassword(me.id, currentPassword);
  if (!confirmed) {
    redirect(`/admin/customers?error=${encodeURIComponent("Incorrect password -- account not removed.")}`);
  }

  const target = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!target) {
    redirect(`/admin/customers?error=${encodeURIComponent("That customer no longer exists.")}`);
  }

  await prisma.customer.delete({ where: { id: customerId } });

  await logAudit(me, "Removed Customer account", target.email);

  revalidatePath("/admin/customers");
  redirect("/admin/customers?removed=1");
}
