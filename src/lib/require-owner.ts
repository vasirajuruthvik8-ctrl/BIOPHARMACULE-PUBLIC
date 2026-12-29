import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/client";

async function requireRole(allowed: Role[]) {
  const session = await auth();
  if (!session?.user?.id) redirect("/admin/login");

  const me = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!me || !allowed.includes(me.role)) redirect("/admin");

  return me;
}

export async function requireOwner() {
  return requireRole(["OWNER"]);
}

/**
 * Owner and Co-founder share everything except the org-chart-level actions
 * (creating/removing Owners, Co-founders, or Managerial Admins, and
 * removing a Customer) -- those stay Owner-exclusive by design, so a
 * trusted Co-founder can never lock the Owner out or be locked out
 * themselves by a peer.
 */
export async function requireCoFounderOrOwner() {
  return requireRole(["OWNER", "CO_FOUNDER"]);
}

/** Owner, Co-founder, and Managerial share the "manage staff and customers" tier. */
export async function requireManagerOrOwner() {
  return requireRole(["OWNER", "CO_FOUNDER", "MANAGERIAL"]);
}

/**
 * Step-up confirmation for account-creation actions: the actor must re-enter
 * their own current password, not just be logged in. Being logged in proves
 * you have a session; this proves you still are who the session says you are
 * at the moment you're about to grant someone else access.
 */
export async function verifyOwnPassword(userId: string, submittedPassword: string) {
  if (!submittedPassword) return false;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return false;
  return bcrypt.compare(submittedPassword, user.passwordHash);
}
