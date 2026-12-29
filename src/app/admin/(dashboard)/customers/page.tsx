import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireManagerOrOwner } from "@/lib/require-owner";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteCustomer } from "./actions";

export const metadata: Metadata = { title: "Customers" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string; removed?: string; error?: string }>;
}) {
  const me = await requireManagerOrOwner();
  const isOwner = me.role === "OWNER";

  const [customers, { added, removed, error }] = await Promise.all([
    prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { inquiries: true } } },
    }),
    searchParams,
  ]);

  return (
    <Container className="max-w-2xl py-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-ink">Customers</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Public accounts — separate from admin access, can only see their own quote history.
          </p>
        </div>
        <ButtonLink href="/admin/customers/new" variant="primary" className="shrink-0">
          Add customer
        </ButtonLink>
      </div>

      {added && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Customer account created.
        </p>
      )}
      {removed && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Customer account removed. Their quote history was kept, just unlinked from an account.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      {customers.length === 0 ? (
        <p className="mt-6 text-sm text-ink-soft">No customer accounts yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-faint">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Quotes</th>
                {isOwner && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">{customer.name}</td>
                  <td className="px-4 py-3 text-ink-soft">{customer.email}</td>
                  <td className="px-4 py-3 text-ink-faint">{customer.company || "—"}</td>
                  <td className="px-4 py-3">
                    {customer._count.inquiries > 0 ? (
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="inline-flex items-center gap-1 tabular-nums text-ink-soft hover:text-primary"
                        aria-label={`View ${customer.name}'s quote requests`}
                      >
                        {customer._count.inquiries}
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    ) : (
                      <span className="tabular-nums text-ink-soft">0</span>
                    )}
                  </td>
                  {isOwner && (
                    <td className="px-4 py-3 text-right">
                      <details className="inline-block text-left">
                        <summary className="inline-block cursor-pointer text-error hover:underline">Remove</summary>
                        <form
                          action={deleteCustomer.bind(null, customer.id)}
                          className="mt-2 flex flex-col gap-2 rounded-md border border-border bg-bg p-3"
                        >
                          <p className="text-xs text-ink-soft">
                            Enter your password to remove {customer.email}.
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
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
