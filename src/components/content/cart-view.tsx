"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCart, type UnitOfMeasure } from "@/lib/cart-context";
import { UNIT_LABEL, UNIT_OF_MEASURE } from "@/lib/units";
import { isHoneypotFilled } from "@/lib/honeypot";
import { combinePhone } from "@/lib/phone";
import { Button, ButtonLink } from "@/components/ui/button";
import { Honeypot } from "@/components/ui/honeypot";
import { PhoneField } from "@/components/ui/phone-field";
import { CountryField } from "@/components/ui/country-field";
import { Label, Input, Textarea } from "@/components/ui/field";
import { submitCart } from "@/app/cart/actions";

type DefaultValues = {
  name: string;
  email: string;
  company: string;
  phone: string;
};

export function CartView({
  defaultValues,
  detectedCountry,
}: {
  defaultValues?: DefaultValues;
  detectedCountry?: string | null;
}) {
  const { items, updateQuantity, updateUnit, removeItem, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-strong bg-surface p-10 text-center">
        <p className="text-sm text-ink-soft">Nothing here yet.</p>
        <ButtonLink href="/products" variant="secondary" className="mt-4">
          Browse products
        </ButtonLink>
      </div>
    );
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSubmitting(true);

    const result = await submitCart(
      {
        name: String(formData.get("name") || ""),
        company: String(formData.get("company") || ""),
        email: String(formData.get("email") || ""),
        phone: combinePhone(String(formData.get("phoneCountry") || ""), String(formData.get("phoneNumber") || "")),
        country: String(formData.get("country") || ""),
        message: String(formData.get("message") || ""),
      },
      items,
      isHoneypotFilled(formData)
    );

    setSubmitting(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    clear();
    router.push("/cart/success");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: "auto", marginBottom: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-3">
                  <div>
                    <Link href={`/products/${item.slug}`} className="text-sm font-medium text-ink hover:text-primary">
                      {item.name}
                    </Link>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0.0001"
                      aria-label={`Quantity of ${item.name}`}
                      value={item.quantity}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (Number.isFinite(value) && value > 0) updateQuantity(item.productId, value);
                      }}
                      className="h-9 w-24 rounded-md border border-border bg-surface px-2 font-mono text-sm tabular-nums text-ink outline-none focus:border-primary"
                    />
                    <select
                      aria-label={`Unit for ${item.name}`}
                      value={item.unit}
                      onChange={(e) => updateUnit(item.productId, e.target.value as UnitOfMeasure)}
                      className="h-9 w-24 rounded-md border border-border bg-surface px-2 text-sm text-ink outline-none focus:border-primary"
                    >
                      {UNIT_OF_MEASURE.map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABEL[u]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="text-xs text-error hover:underline"
                      onClick={() => removeItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="h-fit rounded-lg border border-border bg-surface p-3.5">
        <h2 className="text-sm font-semibold text-ink">Request a quote</h2>
        <p className="mt-1 text-xs leading-snug text-ink-soft">
          No payment, no order placed — we follow up with pricing and availability.
        </p>

        {error && (
          <p className="mt-2 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-xs text-error">
            {error}
          </p>
        )}

        <form action={handleSubmit} className="mt-2.5 flex flex-col gap-2">
          <Honeypot />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required defaultValue={defaultValues?.name} maxLength={160} />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" defaultValue={defaultValues?.company} maxLength={160} />
            </div>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required defaultValue={defaultValues?.email} />
          </div>
          <PhoneField idPrefix="cart-" defaultValue={defaultValues?.phone} />
          <CountryField idPrefix="cart-" defaultValue={detectedCountry} />
          <div>
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea id="message" name="message" rows={2} maxLength={4000} />
          </div>
          <Button type="submit" variant="primary" disabled={submitting} className="mt-0.5 w-full">
            {submitting ? "Sending…" : "Request quote"}
          </Button>
        </form>
      </div>
    </div>
  );
}
