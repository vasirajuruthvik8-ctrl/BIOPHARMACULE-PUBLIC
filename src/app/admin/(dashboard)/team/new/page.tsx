import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireManagerOrOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { Label, Input, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { createAdmin, resetAdminPassword } from "../actions";

export const metadata: Metadata = { title: "Add admin" };

export default async function NewTeamMemberPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const me = await requireManagerOrOwner();
  const isOwner = me.role === "OWNER";
  const { error } = await searchParams;

  const admins = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  const otherAdmins = admins.filter((admin) => admin.id !== me.id);
  // Managerial can only reset passwords for Staff Admin accounts.
  const resettableAdmins = isOwner ? otherAdmins : otherAdmins.filter((admin) => admin.role === "ADMIN");

  return (
    <Container className="max-w-2xl py-10">
      <Link href="/admin/team" className="text-xs text-ink-faint hover:text-primary">
        &larr; Team
      </Link>

      <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Add an admin</h1>

      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="mt-6 rounded-lg border border-border bg-surface p-5">
        <form action={createAdmin} className="flex flex-col gap-3">
          <div>
            <Label htmlFor="name">
              Name <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Input id="name" name="name" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          {isOwner ? (
            <div>
              <Label htmlFor="role">Account type</Label>
              <Select id="role" name="role" defaultValue="ADMIN" required>
                <option value="ADMIN">Staff Admin</option>
                <option value="MANAGERIAL">Managerial Admin</option>
                <option value="CO_FOUNDER">Co-founder</option>
                <option value="OWNER">Owner</option>
              </Select>
            </div>
          ) : (
            <input type="hidden" name="role" value="ADMIN" />
          )}
          <div>
            <Label htmlFor="password">Temporary password</Label>
            <Input id="password" name="password" type="password" required minLength={8} />
          </div>
          <div>
            <Label htmlFor="currentPassword">Your password</Label>
            <Input id="currentPassword" name="currentPassword" type="password" required />
            <p className="mt-1 text-xs text-ink-faint">
              Confirm it&rsquo;s you before granting access to someone else.
            </p>
          </div>
          <p className="text-xs text-ink-faint">
            Share the temporary password with them directly — they can change it themselves afterward from their own
            Profile page.
          </p>
          <SubmitButton pendingText="Adding…" className="mt-1 w-fit">
            Add admin
          </SubmitButton>
        </form>
      </div>

      {resettableAdmins.length > 0 && (
        <div className="mt-6 rounded-lg border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">Reset another admin&rsquo;s password</h2>
          <p className="mt-1 text-xs text-ink-soft">
            For when someone&rsquo;s locked out and email-based reset isn&rsquo;t set up yet — this works entirely
            without email.
          </p>
          <form action={resetAdminPassword} className="mt-4 flex flex-col gap-3">
            <div>
              <Label htmlFor="userId">Admin</Label>
              <Select id="userId" name="userId" required>
                {resettableAdmins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name ? `${admin.name} — ${admin.email}` : admin.email}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <Input id="newPassword" name="newPassword" type="password" required minLength={8} />
            </div>
            <SubmitButton pendingText="Resetting…" variant="secondary" className="mt-1 w-fit">
              Reset password
            </SubmitButton>
          </form>
        </div>
      )}
    </Container>
  );
}
