import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateProfile } from "./actions";

export const metadata: Metadata = { title: "Profile" };

export default async function AdminProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/admin/login");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/admin/login");

  return (
    <Container className="max-w-lg py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Profile</h1>

      {saved && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Profile updated.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}

      <form action={updateProfile} className="mt-6 flex flex-col gap-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={user.name ?? ""} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={user.email} />
        </div>

        <div className="mt-2 rounded-lg border border-border bg-bg p-4">
          <p className="text-sm font-medium text-ink">Change password</p>
          <p className="mt-1 text-xs text-ink-soft">Leave blank to keep your current password.</p>
          <div className="mt-3 flex flex-col gap-3">
            <div>
              <Label htmlFor="currentPassword">Current password</Label>
              <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" />
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} />
            </div>
          </div>
        </div>

        <SubmitButton pendingText="Saving…" className="mt-1 w-fit">
          Save changes
        </SubmitButton>
      </form>
    </Container>
  );
}
