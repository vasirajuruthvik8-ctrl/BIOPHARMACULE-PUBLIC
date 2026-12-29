import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui/container";
import { PrintButton } from "@/components/content/print-button";
import { summarizePayments } from "@/lib/payments";
import { UNIT_LABEL } from "@/lib/units";
import { getSetting, type CompanyOffices } from "@/lib/settings";
import { formatINR } from "@/lib/currency";

export const metadata: Metadata = { title: "Order Summary" };

export default async function OrderPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const [order, offices] = await Promise.all([
    prisma.inquiry.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, product: true, payments: true, shippingAddress: true },
    }),
    getSetting<CompanyOffices>("company.offices"),
  ]);

  if (!order || order.customerId !== customer.id || order.status !== "ORDERED") notFound();

  const india = offices?.offices.find((o) => o.country === "India");
  const summary = summarizePayments(order.payments, order.totalAmount);

  return (
    <Container className="max-w-2xl py-10 print:py-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <p className="text-sm text-ink-soft">This page is formatted for printing / saving as a PDF.</p>
        <PrintButton />
      </div>

      <div className="border-b border-border pb-4">
        <p className="font-serif text-xl font-semibold text-ink">BioPharmacule Private Limited</p>
        {india && (
          <p className="mt-1 text-xs text-ink-soft">
            {india.addressLines.join(", ")} · {india.email}
            {india.phone ? ` · ${india.phone}` : ""}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Order Summary</p>
          <p className="mt-1 text-sm text-ink-soft">Order ID: {order.id}</p>
          <p className="text-sm text-ink-soft">
            Date:{" "}
            {order.createdAt.toLocaleDateString("en-IN", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "Asia/Kolkata",
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Billed to</p>
          <p className="mt-1 text-sm text-ink">{customer.name}</p>
          {customer.company && <p className="text-sm text-ink-soft">{customer.company}</p>}
          <p className="text-sm text-ink-soft">{customer.email}</p>
        </div>
      </div>

      {order.shippingAddress && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Ship to</p>
          <p className="mt-1 text-sm text-ink">{order.shippingAddress.contactName}</p>
          <p className="text-sm text-ink-soft">{order.shippingAddress.contactPhone}</p>
          <p className="text-sm text-ink-soft">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
          </p>
          <p className="text-sm text-ink-soft">
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
          </p>
          <p className="text-sm text-ink-soft">{order.shippingAddress.country}</p>
        </div>
      )}

      <table className="mt-6 w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-faint">
            <th className="py-2 font-semibold">Item</th>
            <th className="py-2 font-semibold text-right">Quantity</th>
          </tr>
        </thead>
        <tbody>
          {order.items.length > 0 ? (
            order.items.map((item) => (
              <tr key={item.id} className="border-b border-border">
                <td className="py-2 text-ink">{item.product.name}</td>
                <td className="py-2 text-right text-ink-soft">
                  {item.quantity} {UNIT_LABEL[item.unit]}
                </td>
              </tr>
            ))
          ) : (
            <tr className="border-b border-border">
              <td className="py-2 text-ink" colSpan={2}>
                {order.product?.name ?? order.message}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {summary.totalAmount != null && (
        <div className="mt-6 flex flex-col items-end gap-1 text-sm">
          <p className="text-ink">
            Total: <span className="font-semibold">{formatINR(summary.totalAmount)}</span>
          </p>
          <p className="text-ink-soft">Paid: {formatINR(summary.totalPaid)}</p>
          {summary.remaining ? <p className="font-medium text-warning">Remaining: {formatINR(summary.remaining)}</p> : null}
        </div>
      )}

      {summary.labeledPayments.length > 0 && (
        <div className="mt-6 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Payment history</p>
          <ul className="mt-2 flex flex-col gap-1">
            {summary.labeledPayments.map((payment) => (
              <li key={payment.id} className="flex justify-between text-sm text-ink-soft">
                <span>
                  {payment.label}
                  {payment.note ? ` — ${payment.note}` : ""}
                </span>
                <span>
                  {formatINR(payment.amount)} ·{" "}
                  {payment.paidAt.toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-10 text-xs text-ink-faint">
        This is a summary generated for your records and is not a tax invoice.
      </p>
    </Container>
  );
}
