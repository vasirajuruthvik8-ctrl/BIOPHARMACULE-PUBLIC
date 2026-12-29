import type { Metadata } from "next";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Reset Password" };

async function resetPassword(token: string, formData: FormData) {
  "use server";
  const password = formData.get("password");
  if (typeof password !== "string" || password.length < 8) {
    redirect(`/account/reset-password/${token}?error=weak`);
  }

  const customer = await prisma.customer.findUnique({ where: { passwordResetToken: token } });
  if (!customer || !customer.passwordResetExpires || customer.passwordResetExpires < new Date()) {
    redirect(`/account/reset-password/${token}?error=invalid`);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.customer.update({
    where: { id: customer.id },
    data: { passwordHash, passwordResetToken: null, passwordResetExpires: null },
  });

  redirect("/account/login?reset=1");
}

export default async function CustomerResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const { error } = await searchParams;

  const customer = await prisma.customer.findUnique({ where: { passwordResetToken: token } });
  const isValid = !!customer && !!customer.passwordResetExpires && customer.passwordResetExpires > new Date();

  const resetWithToken = resetPassword.bind(null, token);

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Account</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Reset password</h1>

        {!isValid ? (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
            This reset link is invalid or has expired. Request a new one from the sign in page.
          </p>
        ) : (
          <>
            {error === "weak" && (
              <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
                Password must be at least 8 characters.
              </p>
            )}
            <form action={resetWithToken} className="mt-6 flex flex-col gap-4">
              <div>
                <Label htmlFor="password">New password</Label>
                <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
              </div>
              <SubmitButton pendingText="Saving…" className="mt-2 w-full">
                Set new password
              </SubmitButton>
            </form>
          </>
        )}
      </div>
    </Container>
  );
}
