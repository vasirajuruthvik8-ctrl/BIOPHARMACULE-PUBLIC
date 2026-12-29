import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { logout } from "@/app/account/actions";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SignOutButton } from "@/components/ui/sign-out-button";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const [orderCount, inquiryCount, savedCount, addressCount] = await Promise.all([
    prisma.inquiry.count({ where: { customerId: customer.id, status: "ORDERED" } }),
    prisma.inquiry.count({ where: { customerId: customer.id } }),
    prisma.savedProduct.count({ where: { customerId: customer.id } }),
    prisma.address.count({ where: { customerId: customer.id } }),
  ]);

  return (
    <Container className="py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">Account</p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">Welcome, {customer.name}</h1>
          <p className="mt-1 text-sm text-ink-soft">{customer.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <ButtonLink href="/account/profile" variant="secondary">
            Edit profile
          </ButtonLink>
          <SignOutButton action={logout} redirectTo="/" variant="ghost">
            Sign out
          </SignOutButton>
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/account/orders"
          className="rounded-lg border border-teal/30 bg-teal-soft p-6 transition-colors hover:border-teal/50"
        >
          <p className="font-serif text-lg font-semibold text-ink">
            Your orders <span className="text-sm font-normal text-ink-faint">({orderCount})</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Quote requests our team has confirmed as an order, with payment status and history.
          </p>
        </Link>

        <Link
          href="/account/inquiries"
          className="rounded-lg border border-border bg-surface p-6 transition-colors hover:border-primary/40"
        >
          <p className="font-serif text-lg font-semibold text-ink">
            Quote requests <span className="text-sm font-normal text-ink-faint">({inquiryCount})</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">Every quote request you&rsquo;ve submitted, at every stage.</p>
        </Link>

        <Link
          href="/account/saved"
          className="rounded-lg border border-border bg-surface p-6 transition-colors hover:border-primary/40"
        >
          <p className="font-serif text-lg font-semibold text-ink">
            Saved products <span className="text-sm font-normal text-ink-faint">({savedCount})</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">Products you&rsquo;ve saved for later.</p>
        </Link>

        <Link
          href="/account/addresses"
          className="rounded-lg border border-border bg-surface p-6 transition-colors hover:border-primary/40"
        >
          <p className="font-serif text-lg font-semibold text-ink">
            Addresses <span className="text-sm font-normal text-ink-faint">({addressCount})</span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">Saved shipping addresses, picked when you accept a quote.</p>
        </Link>
      </div>
    </Container>
  );
}
