"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "./logo";
import { CartIcon } from "./cart-icon";
import { Container } from "@/components/ui/container";
import { SignOutButton } from "@/components/ui/sign-out-button";
import { QuickInquiryDialog } from "@/components/content/quick-inquiry-dialog";
import type { NavNode } from "@/lib/navigation";

function DesktopNavLink({ item }: { item: NavNode }) {
  if (item.children.length === 0) {
    return (
      <Link
        href={item.href}
        className="whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-primary"
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div className="group relative">
      <button
        type="button"
        className="flex items-center gap-1 whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-primary"
        aria-haspopup="true"
      >
        {item.label}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true" className="mt-px">
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="invisible absolute left-0 top-full z-20 min-w-52 rounded-md border border-border bg-surface py-2 opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        {item.children.map((child) => (
          <Link
            key={child.id}
            href={child.href}
            className="block px-4 py-2 text-sm text-ink-soft hover:bg-bg hover:text-primary"
          >
            {child.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader({
  nav,
  customerName,
  customerPrefill,
  isAdmin,
  adminLabel,
  adminSignOutAction,
  customerSignOutAction,
  detectedCountry,
}: {
  nav: NavNode[];
  customerName: string | null;
  customerPrefill: { name: string; email: string; phone: string | null; company: string | null } | null;
  isAdmin: boolean;
  adminLabel: string | null;
  adminSignOutAction: () => Promise<void>;
  customerSignOutAction: () => Promise<void>;
  detectedCountry: string | null;
}) {
  const [open, setOpen] = useState(false);

  const accountLinkClass =
    "text-sm font-medium text-ink-soft transition-colors hover:text-primary";

  return (
    <header className="sticky top-0 z-30 border-b border-border-strong bg-primary-soft/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between md:h-[4.75rem]">
        <Logo />

        <nav className="hidden items-center gap-5 lg:gap-6 md:flex" aria-label="Primary">
          {nav.map((item) => (
            <DesktopNavLink key={item.id} item={item} />
          ))}
        </nav>

        <div className="hidden md:block">
          <QuickInquiryDialog
            detectedCountry={detectedCountry}
            customer={customerPrefill}
            triggerClassName="rounded-full border border-primary px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary-soft whitespace-nowrap"
          />
        </div>

        <div className="flex items-center gap-1">
          {customerName ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/account" className={accountLinkClass}>
                My account
                <span className="text-ink-faint"> ({customerName.split(" ")[0]})</span>
              </Link>
              <span className="text-ink-faint" aria-hidden="true">
                &bull;
              </span>
              <SignOutButton action={customerSignOutAction} redirectTo="/" className={accountLinkClass}>
                Sign out
              </SignOutButton>
            </div>
          ) : isAdmin ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/admin" className={accountLinkClass}>
                {adminLabel ?? "Admin"}
              </Link>
              <span className="text-ink-faint" aria-hidden="true">
                &bull;
              </span>
              <SignOutButton action={adminSignOutAction} redirectTo="/account/login" className={accountLinkClass}>
                Sign out
              </SignOutButton>
            </div>
          ) : (
            <Link href="/account/login" className={`hidden md:block ${accountLinkClass}`}>
              Sign in / Register
            </Link>
          )}
          <CartIcon />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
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
      </Container>

      {open && (
        <div id="mobile-nav" className="border-t border-border-strong bg-primary-soft md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {nav.map((item) => (
              <div key={item.id}>
                <Link
                  href={item.href}
                  className="block rounded-md px-2 py-2.5 text-sm font-medium text-ink hover:bg-bg"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
                {item.children.length > 0 && (
                  <div className="ml-3 flex flex-col border-l border-border pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.id}
                        href={child.href}
                        className="block rounded-md px-2 py-2 text-sm text-ink-soft hover:bg-bg hover:text-primary"
                        onClick={() => setOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-1">
              <QuickInquiryDialog
                detectedCountry={detectedCountry}
                customer={customerPrefill}
                triggerClassName="block w-full rounded-md px-2 py-2.5 text-left text-sm font-medium text-primary hover:bg-bg"
              />
            </div>
            {customerName ? (
              <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
                <Link
                  href="/account"
                  className="block rounded-md px-2 py-2 text-sm font-medium text-ink hover:bg-bg"
                  onClick={() => setOpen(false)}
                >
                  {`My account (${customerName.split(" ")[0]})`}
                </Link>
                <SignOutButton
                  action={customerSignOutAction}
                  redirectTo="/"
                  className="rounded-md px-2 py-2 text-sm font-medium text-ink-soft hover:bg-bg hover:text-primary"
                >
                  Sign out
                </SignOutButton>
              </div>
            ) : isAdmin ? (
              <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
                <Link
                  href="/admin"
                  className="block rounded-md px-2 py-2 text-sm font-medium text-ink hover:bg-bg"
                  onClick={() => setOpen(false)}
                >
                  {`${adminLabel ?? "Admin"} — Dashboard`}
                </Link>
                <SignOutButton
                  action={adminSignOutAction}
                  redirectTo="/account/login"
                  className="rounded-md px-2 py-2 text-sm font-medium text-ink-soft hover:bg-bg hover:text-primary"
                >
                  Sign out
                </SignOutButton>
              </div>
            ) : (
              <Link
                href="/account/login"
                className="mt-2 block rounded-md border-t border-border px-2 pt-3 text-sm font-medium text-ink hover:bg-bg"
                onClick={() => setOpen(false)}
              >
                Sign in / Register
              </Link>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
