"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

// A native <details> disclosure styled like the site nav's dropdown --
// reliable click/tap-to-open on every device. Closes on an outside click
// (native <details> only closes on re-clicking the summary otherwise).
export function FilterDropdown({
  label,
  active,
  children,
}: {
  label: string;
  active: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const el = ref.current;
      if (el && el.open && !el.contains(event.target as Node)) {
        el.open = false;
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <details ref={ref} className="group relative">
      <summary
        className={`inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors [&::-webkit-details-marker]:hidden ${
          active ? "border-primary bg-primary-soft text-primary" : "border-border text-ink-soft hover:border-primary/40"
        }`}
      >
        {label}
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          fill="none"
          aria-hidden="true"
          className="mt-px transition-transform group-open:rotate-180"
        >
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="absolute left-0 top-full z-20 mt-1.5 min-w-48 rounded-md border border-border bg-surface py-1.5 shadow-lg">
        {children}
      </div>
    </details>
  );
}

export function FilterDropdownItem({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`block px-4 py-2 text-sm hover:bg-bg hover:text-primary ${active ? "font-semibold text-primary" : "text-ink-soft"}`}
    >
      {children}
    </Link>
  );
}
