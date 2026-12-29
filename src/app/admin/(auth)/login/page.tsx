import type { Metadata } from "next";
import Link from "next/link";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Admin Login" };

async function login(formData: FormData) {
  "use server";

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`admin-login:${identifier}`);
  if (!allowed) {
    redirect("/admin/login?error=2");
  }

  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/admin/login?error=1");
    }
    throw error;
  }
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const { error, reset } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Admin</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Sign in</h1>

        <div className="mt-4 inline-flex rounded-full border border-border bg-surface p-1">
          <Link
            href="/account/login"
            className="rounded-full px-4 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-primary"
          >
            Customer
          </Link>
          <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-white">Staff</span>
        </div>

        {reset && (
          <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
            Password updated — sign in with your new password.
          </p>
        )}

        {error === "2" && (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
            Too many attempts — please try again in a few minutes.
          </p>
        )}
        {error === "1" && (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
            Incorrect email or password.
          </p>
        )}

        <form action={login} className="mt-6 flex flex-col gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <SubmitButton pendingText="Signing in…" className="mt-2 w-full">
            Sign in
          </SubmitButton>
        </form>

        <Link href="/admin/forgot-password" className="mt-4 inline-block text-sm text-primary hover:underline">
          Forgot password?
        </Link>

        <p className="mt-8 border-t border-border pt-4 text-sm text-ink-soft">
          Customer, not staff?{" "}
          <Link href="/account/login" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </Container>
  );
}
