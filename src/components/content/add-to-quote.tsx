"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart, type UnitOfMeasure } from "@/lib/cart-context";
import { useToast } from "@/lib/toast-context";
import { UNIT_OPTIONS } from "@/lib/units";
import { Button } from "@/components/ui/button";
import { Label, Input, Select } from "@/components/ui/field";

export function AddToQuote({
  productId,
  name,
  slug,
}: {
  productId: string;
  name: string;
  slug: string;
}) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState<UnitOfMeasure>("KG");
  const [added, setAdded] = useState(false);

  const parsedQuantity = Number(quantity);
  const isValid = quantity.trim() !== "" && Number.isFinite(parsedQuantity) && parsedQuantity > 0;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="quote-quantity">Quantity</Label>
          <Input
            id="quote-quantity"
            type="number"
            inputMode="decimal"
            step="any"
            min="0.0001"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="font-mono"
          />
        </div>
        <div>
          <Label htmlFor="quote-unit">Unit</Label>
          <Select
            id="quote-unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as UnitOfMeasure)}
          >
            {UNIT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Button
          type="button"
          variant="primary"
          disabled={!isValid}
          onClick={() => {
            addItem({ productId, name, slug }, parsedQuantity, unit);
            setAdded(true);
            showToast(`${name} added to quote list`);
          }}
          className="w-full"
        >
          Add to quote
        </Button>
        {added && (
          <Link href="/cart" className="text-sm font-medium text-primary hover:underline">
            View quote list &rarr;
          </Link>
        )}
      </div>
      <p className="text-xs leading-snug text-ink-faint">Pricing is quoted per order, not listed here.</p>
    </div>
  );
}
