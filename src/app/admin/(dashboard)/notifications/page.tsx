import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Prisma, Role } from "@/generated/prisma/client";
import { ROLE_LABEL } from "@/lib/roles";

export const metadata: Metadata = { title: "Notifications" };

// Owner and Staff Admin can technically show up here too (Owner acting on
// their own account, or a defensive fallback), but the roles this page
// exists to watch are Co-founder and Managerial -- kept first in the list.
const ROLE_FILTERS: Role[] = ["CO_FOUNDER", "MANAGERIAL", "OWNER", "ADMIN"];

function formatTimestamp(date: Date) {
  return date.toLocaleString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function buildHref(role: string | undefined, date: string | undefined) {
  const params = new URLSearchParams();
  if (role) params.set("role", role);
  if (date) params.set("date", date);
  const qs = params.toString();
  return qs ? `/admin/notifications?${qs}` : "/admin/notifications";
}

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; date?: string }>;
}) {
  await requireOwner();
  const { role, date } = await searchParams;

  const validRole = ROLE_FILTERS.includes(role as Role) ? (role as Role) : undefined;

  const where: Prisma.AuditLogWhereInput = {};
  if (validRole) where.actorRole = validRole;
  if (date) {
    const start = new Date(`${date}T00:00:00`);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.createdAt = { gte: start, lt: end };
    }
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <Container className="max-w-3xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Notifications</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Sensitive account actions (creating, removing, or resetting a password for an admin or customer account),
        most recent first.
      </p>

      <form action="/admin/notifications" className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <Label htmlFor="date">Date</Label>
          <Input id="date" name="date" type="date" defaultValue={date ?? ""} className="w-auto" />
        </div>
        {validRole && <input type="hidden" name="role" value={validRole} />}
        <SubmitButton variant="secondary">Filter</SubmitButton>
        {(date || validRole) && (
          <Link href="/admin/notifications" className="text-sm text-ink-soft hover:text-primary">
            Clear filters
          </Link>
        )}
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={buildHref(undefined, date)}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            !validRole ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
          }`}
        >
          All
        </Link>
        {ROLE_FILTERS.map((r) => (
          <Link
            key={r}
            href={buildHref(r, date)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              validRole === r ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft"
            }`}
          >
            {ROLE_LABEL[r]}
          </Link>
        ))}
      </div>

      {logs.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
          <p className="text-sm text-ink-soft">No matching notifications.</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col divide-y divide-border rounded-md border border-border bg-surface">
          {logs.map((log) => (
            <div key={log.id} className="p-4">
              <p className="text-sm font-medium text-ink">
                {log.actorName}{" "}
                <span className="font-normal text-ink-faint">
                  ({ROLE_LABEL[log.actorRole]}, {log.actorEmail})
                </span>
              </p>
              <p className="mt-0.5 text-sm text-ink-soft">
                {log.action} — <span className="text-ink">{log.targetLabel}</span>
              </p>
              <p className="mt-1 font-mono text-xs text-ink-faint">{formatTimestamp(log.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
