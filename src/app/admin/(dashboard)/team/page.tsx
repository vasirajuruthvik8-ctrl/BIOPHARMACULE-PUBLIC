import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireManagerOrOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteAdmin } from "./actions";
import type { Role } from "@/generated/prisma/client";
import { ROLE_LABEL } from "@/lib/roles";

export const metadata: Metadata = { title: "Team" };

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string; removed?: string; reset?: string; error?: string }>;
}) {
  const me = await requireManagerOrOwner();
  const isOwner = me.role === "OWNER";
  // Owner can remove anyone (subject to the last-Owner guard); Co-founder can
  // only remove Staff Admins; Managerial can't remove anyone.
  const canRemove = (targetRole: Role) => isOwner || (me.role === "CO_FOUNDER" && targetRole === "ADMIN");

  const [admins, { added, removed, reset, error }] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
    searchParams,
  ]);

  return (
    <Container className="max-w-2xl py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink">Team</h1>
          <p className="mt-1 text-sm text-ink-soft">Everyone with admin access to this site, and their role.</p>
        </div>
        <ButtonLink href="/admin/team/new" variant="primary" className="shrink-0">
          Add admin
        </ButtonLink>
      </div>

      {added && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Admin account created.
        </p>
      )}
      {removed && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Admin account removed.
        </p>
      )}
      {reset && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Password reset for {reset}. Share the new password with them directly.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-faint">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Added</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium text-ink">{admin.name || "—"}</td>
                <td className="px-4 py-3 text-ink-soft">{admin.email}</td>
                <td className="px-4 py-3 text-ink-soft">{ROLE_LABEL[admin.role]}</td>
                <td className="px-4 py-3 text-ink-faint">
                  {admin.createdAt.toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </td>
                <td className="px-4 py-3 text-right">
                  {admin.id === me.id ? (
                    <span className="text-ink-faint">You</span>
                  ) : canRemove(admin.role) ? (
                    <details className="inline-block text-left">
                      <summary className="inline-block cursor-pointer text-error hover:underline">Remove</summary>
                      <form
                        action={deleteAdmin.bind(null, admin.id)}
                        className="mt-2 flex flex-col gap-2 rounded-md border border-border bg-bg p-3"
                      >
                        <p className="text-xs text-ink-soft">
                          Enter your password to remove {admin.email}.
                        </p>
                        <Input
                          type="password"
                          name="currentPassword"
                          placeholder="Your password"
                          required
                          className="w-48"
                        />
                        <SubmitButton pendingText="Removing…" variant="destructive" className="w-fit">
                          Confirm removal
                        </SubmitButton>
                      </form>
                    </details>
                  ) : (
                    <span className="text-ink-faint">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Container>
  );
}
