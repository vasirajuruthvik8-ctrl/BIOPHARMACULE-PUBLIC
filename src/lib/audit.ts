import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/client";

type Actor = { name: string | null; email: string; role: Role };

/**
 * Records a sensitive account-management action (create/remove/reset an
 * admin or customer account). Stores the actor and target as plain text
 * snapshots rather than relations, so the entry stays meaningful even if
 * that account is later deleted -- an audit trail that could vanish along
 * with the thing it's supposed to be evidence of would defeat the point.
 */
export async function logAudit(actor: Actor, action: string, targetLabel: string) {
  await prisma.auditLog.create({
    data: {
      actorName: actor.name || actor.email,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      targetLabel,
    },
  });
}
