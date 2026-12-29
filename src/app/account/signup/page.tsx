import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { signup } from "@/app/account/actions";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { Honeypot } from "@/components/ui/honeypot";
import { PhoneField } from "@/components/ui/phone-field";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Create Account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; fromInquiry?: string; name?: string; email?: string }>;
}) {
  const customer = await getCurrentCustomer();
  if (customer) redirect("/account");

  const { error, fromInquiry, name, email } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Account</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Create an account</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {fromInquiry
            ? "Create an account to accept your quote and keep a record of your order."
            : "Track your quote requests and speed up future submissions."}
        </p>

        {error && (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
            {error}
          </p>
        )}

        <form action={signup} className="mt-6 flex flex-col gap-4">
          <Honeypot />
          {fromInquiry && <input type="hidden" name="fromInquiryToken" value={fromInquiry} />}
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" type="text" required autoComplete="name" maxLength={160} defaultValue={name} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" defaultValue={email} />
          </div>
          <div>
            <Label htmlFor="company">
              Company <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Input id="company" name="company" type="text" autoComplete="organization" maxLength={160} />
          </div>
          <PhoneField idPrefix="signup-" />
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
          </div>
          <label htmlFor="agree-terms" className="flex items-start gap-2 text-sm text-ink-soft">
            <input
              id="agree-terms"
              name="agreeTerms"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-primary hover:underline">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link href="/privacy-policy" target="_blank" className="text-primary hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <SubmitButton pendingText="Creating account…" className="mt-2 w-full">
            Create account
          </SubmitButton>
        </form>

        <p className="mt-4 text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/account/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </Container>
  );
}
