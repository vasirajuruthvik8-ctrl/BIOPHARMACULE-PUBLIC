import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { login } from "@/app/account/actions";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Sign In" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const customer = await getCurrentCustomer();
  if (customer) redirect("/account");

  const { error, reset } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Account</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Sign in</h1>

        <div className="mt-4 inline-flex rounded-full border border-border bg-surface p-1">
          <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white">Customer</span>
          <Link
            href="/admin/login"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
          >
            Staff
          </Link>
        </div>

        {reset && (
          <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
            Password reset. Sign in with your new password.
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
            {error}
          </p>
        )}

        <form action={login} className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href="/account/forgot-password" className="text-xs text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <SubmitButton pendingText="Signing in…" className="mt-2 w-full">
            Sign in
          </SubmitButton>
        </form>

        <p className="mt-4 text-sm text-ink-soft">
          Don&apos;t have an account?{" "}
          <Link href="/account/signup" className="text-primary hover:underline">
            Create one
          </Link>
        </p>

        <p className="mt-8 border-t border-border pt-4 text-sm text-ink-soft">
          Staff member?{" "}
          <Link href="/admin/login" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </Container>
  );
}
