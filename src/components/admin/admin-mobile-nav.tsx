"use client";

import { useState } from "react";
import Link from "next/link";
import { SignOutButton } from "@/components/ui/sign-out-button";

type NavItem = { label: string; href: string };

export function AdminMobileNav({
  navItems,
  roleLabel,
  signOutAction,
}: {
  navItems: NavItem[];
  roleLabel: string;
  signOutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border bg-surface sm:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">BioPharmacule</p>
          <p className="text-sm text-ink-soft">{roleLabel}</p>
        </div>
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          aria-label={open ? "Close admin menu" : "Open admin menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M2.5 5h15M2.5 10h15M2.5 15h15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <nav id="admin-mobile-nav" className="flex flex-col gap-0.5 border-t border-border px-4 py-3" aria-label="Admin">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-soft hover:bg-bg hover:text-primary"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-2 border-t border-border pt-2">
            <SignOutButton
              action={signOutAction}
              redirectTo="/account/login"
              className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-ink-soft hover:bg-bg hover:text-primary"
            >
              Sign out
            </SignOutButton>
          </div>
        </nav>
      )}
    </div>
  );
}
