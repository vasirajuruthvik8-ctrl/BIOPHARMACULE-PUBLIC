import type { Metadata } from "next";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { isHoneypotFilled } from "@/lib/honeypot";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Forgot Password" };

async function requestReset(formData: FormData) {
  "use server";
  if (isHoneypotFilled(formData)) {
    redirect("/admin/forgot-password?sent=1");
  }

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`admin-forgot-password:${identifier}`);
  if (!allowed) redirect("/admin/forgot-password?sent=1");

  const email = formData.get("email");
  if (typeof email !== "string" || !email) return;

  const user = await prisma.user.findUnique({ where: { email } });

  // Always behave the same way whether or not the account exists, so this
  // form can't be used to check which emails have admin accounts.
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken: token, passwordResetExpires },
    });

    await sendEmail({
      to: user.email,
      subject: "Reset your BioPharmacule admin password",
      text: `Reset your password: ${siteUrl}/admin/reset-password/${token}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
    });
  }

  redirect("/admin/forgot-password?sent=1");
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const { sent } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Forgot password</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Enter your admin email and we&rsquo;ll send a reset link if an account exists.
        </p>

        {sent && (
          <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
            If that email has an admin account, a reset link is on its way.
          </p>
        )}

        <form action={requestReset} className="mt-6 flex flex-col gap-4">
          <Honeypot />
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <SubmitButton pendingText="Sending…" className="mt-2 w-full">
            Send reset link
          </SubmitButton>
        </form>
      </div>
    </Container>
  );
}
