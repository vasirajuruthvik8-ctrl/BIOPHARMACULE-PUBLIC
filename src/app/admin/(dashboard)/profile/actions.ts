"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateProfile(formData: FormData) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/admin/login");

  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/admin/login");

  const data: { name?: string; email?: string; passwordHash?: string } = { name, email };

  if (newPassword) {
    const currentValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!currentValid) {
      redirect("/admin/profile?error=" + encodeURIComponent("Current password is incorrect."));
    }
    if (newPassword.length < 8) {
      redirect("/admin/profile?error=" + encodeURIComponent("New password must be at least 8 characters."));
    }
    data.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  await prisma.user.update({ where: { id: userId }, data });

  revalidatePath("/admin/profile");
  redirect("/admin/profile?saved=1");
}
