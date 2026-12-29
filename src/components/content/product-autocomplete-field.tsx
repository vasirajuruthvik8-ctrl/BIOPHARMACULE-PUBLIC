"use client";

import { useEffect, useRef, useState } from "react";
import { Label, Input } from "@/components/ui/field";

type Suggestion = {
  id: string;
  name: string;
  slug: string;
  category: string;
  casNumber: string | null;
};

/**
 * A free-text product field that also offers catalogue suggestions --
 * picking one links the inquiry to a real Product (productId), while
 * typing something not in the catalogue still submits as plain text, same
 * as before. Reuses the same suggestions endpoint as the Products search bar.
 */
export function ProductAutocompleteField({ defaultValue = "" }: { defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [productId, setProductId] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2 || productId) {
      // Clears stale suggestions immediately rather than waiting out the
      // debounce below -- the effect already exists for the async fetch,
      // this early-exit branch just shares it.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSuggestions(data.results ?? []);
      setOpen(true);
    }, 250);

    return () => clearTimeout(timeout);
  }, [value, productId]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <Label htmlFor="product">
        Product <span className="text-ink-soft/60">(optional)</span>
      </Label>
      <Input
        id="product"
        name="product"
        autoComplete="off"
        placeholder="e.g. Phenylboronic Acid"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setProductId("");
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
      />
      <input type="hidden" name="productId" value={productId} />

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-border bg-surface shadow-lg">
          {suggestions.map((s) => (
            <button
              type="button"
              key={s.id}
              onClick={() => {
                setValue(s.name);
                setProductId(s.id);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-primary-soft"
            >
              <span>
                <span className="text-ink">{s.name}</span>
                <span className="ml-2 text-xs text-ink-faint">{s.category}</span>
              </span>
              {s.casNumber && <span className="font-mono text-xs text-ink-faint">{s.casNumber}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
