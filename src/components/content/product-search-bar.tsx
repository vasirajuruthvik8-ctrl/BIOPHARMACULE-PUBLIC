"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

type Suggestion = {
  id: string;
  name: string;
  slug: string;
  category: string;
  casNumber: string | null;
};

export function ProductSearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2) {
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
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) params.set("q", value.trim());
    else params.delete("q");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={submitSearch}>
        <label htmlFor="product-search" className="sr-only">
          Search products by name, CAS number, formula, product code, or keyword
        </label>
        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3.5 shadow-sm transition-all focus-within:border-primary focus-within:shadow-md">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 text-ink-faint">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            id="product-search"
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder="Search by name, CAS number, formula, product code, or keyword…"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
            autoComplete="off"
          />
        </div>
      </form>

      <AnimatePresence>
        {open && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-lg"
          >
            {suggestions.map((s) => (
              <Link
                key={s.id}
                href={`/products/${s.slug}`}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-primary-soft"
                onClick={() => setOpen(false)}
              >
                <span>
                  <span className="text-ink">{s.name}</span>
                  <span className="ml-2 text-xs text-ink-faint">{s.category}</span>
                </span>
                {s.casNumber && <span className="font-mono text-xs text-ink-faint">{s.casNumber}</span>}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
