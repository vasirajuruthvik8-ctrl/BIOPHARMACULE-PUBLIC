"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireCoFounderOrOwner, requireManagerOrOwner, verifyOwnPassword } from "@/lib/require-owner";
import { logAudit } from "@/lib/audit";
import { adminCreateSchema } from "@/lib/validations/admin";
import type { Role } from "@/generated/prisma/client";
import { ROLE_LABEL } from "@/lib/roles";

export async function createAdmin(formData: FormData) {
  const me = await requireManagerOrOwner();

  const requestedRole = String(formData.get("role") || "ADMIN") as Role;
  const creatableRoles: Role[] = me.role === "OWNER" ? ["OWNER", "CO_FOUNDER", "MANAGERIAL", "ADMIN"] : ["ADMIN"];
  if (!creatableRoles.includes(requestedRole)) {
    redirect(`/admin/team/new?error=${encodeURIComponent("You don't have permission to create that account type.")}`);
  }

  const currentPassword = String(formData.get("currentPassword") || "");
  const confirmed = await verifyOwnPassword(me.id, currentPassword);
  if (!confirmed) {
    redirect(`/admin/team/new?error=${encodeURIComponent("Incorrect password -- account not created.")}`);
  }

  const parsed = adminCreateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(`/admin/team/new?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    redirect(`/admin/team/new?error=${encodeURIComponent("An admin with that email already exists.")}`);
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.create({
    data: {
      email: parsed.data.email,
      name: parsed.data.name || null,
      passwordHash,
      role: requestedRole,
    },
  });

  await logAudit(me, `Created ${ROLE_LABEL[requestedRole]} account`, parsed.data.email);

  revalidatePath("/admin/team");
  revalidatePath("/admin/team/new");
  redirect("/admin/team?added=1");
}

export async function resetAdminPassword(formData: FormData) {
  const me = await requireManagerOrOwner();

  const userId = formData.get("userId");
  const newPassword = formData.get("newPassword");

  if (typeof userId !== "string" || typeof newPassword !== "string" || newPassword.length < 8) {
    redirect(`/admin/team/new?error=${encodeURIComponent("Password must be at least 8 characters.")}`);
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    redirect(`/admin/team/new?error=${encodeURIComponent("That admin no longer exists.")}`);
  }

  // Managerial and Co-founder can only reset Staff Admin passwords -- not
  // Owner, Co-founder, or Managerial peers.
  if (me.role !== "OWNER" && target.role !== "ADMIN") {
    redirect(`/admin/team/new?error=${encodeURIComponent("You can only reset passwords for Staff Admin accounts.")}`);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, passwordResetToken: null, passwordResetExpires: null },
  });

  await logAudit(me, "Reset password", target.email);

  revalidatePath("/admin/team");
  revalidatePath("/admin/team/new");
  redirect(`/admin/team?reset=${encodeURIComponent(target.email)}`);
}

export async function deleteAdmin(userId: string, formData: FormData) {
  const me = await requireCoFounderOrOwner();
  if (me.id === userId) {
    redirect(`/admin/team?error=${encodeURIComponent("You can't remove your own account.")}`);
  }

  const currentPassword = String(formData.get("currentPassword") || "");
  const confirmed = await verifyOwnPassword(me.id, currentPassword);
  if (!confirmed) {
    redirect(`/admin/team?error=${encodeURIComponent("Incorrect password -- account not removed.")}`);
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    redirect(`/admin/team?error=${encodeURIComponent("That admin no longer exists.")}`);
  }

  // Co-founder can only remove Staff Admins -- Owner, Co-founder, and
  // Managerial accounts can only be removed by the Owner.
  if (me.role === "CO_FOUNDER" && target.role !== "ADMIN") {
    redirect(`/admin/team?error=${encodeURIComponent("You can only remove Staff Admin accounts.")}`);
  }

  if (target.role === "OWNER") {
    const ownerCount = await prisma.user.count({ where: { role: "OWNER" } });
    if (ownerCount <= 1) {
      redirect(`/admin/team?error=${encodeURIComponent("Can't remove the last remaining Owner.")}`);
    }
  }

  await prisma.user.delete({ where: { id: userId } });

  await logAudit(me, `Removed ${ROLE_LABEL[target.role]} account`, target.email);

  revalidatePath("/admin/team");
  redirect("/admin/team?removed=1");
}
