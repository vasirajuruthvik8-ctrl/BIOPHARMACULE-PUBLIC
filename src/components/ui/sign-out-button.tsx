"use client";

import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";

/**
 * Signs out via the given server action, then forces a full hard reload
 * instead of letting Next's client router handle the post-signOut
 * navigation. The client router can reuse an already-mounted layout
 * (including the header) across a soft navigation even after the session
 * cookie is gone server-side, which left "Sign out" showing after signing
 * out. A hard reload has no cache to be stale.
 *
 * Renders as a plain unstyled trigger (for use inline with plain-text nav
 * links) unless `variant` is given, in which case it renders as the
 * standard Button component.
 */
export function SignOutButton({
  action,
  redirectTo,
  variant,
  className = "",
  children,
}: {
  action: () => Promise<void>;
  redirectTo: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}) {
  const handleClick = async () => {
    try {
      await action();
    } catch {
      // redirect() inside the action surfaces as a thrown control-flow
      // signal in some Next.js versions -- ignore it, the hard navigation
      // below is what actually matters here.
    }
    window.location.href = redirectTo;
  };

  if (variant) {
    return (
      <Button type="button" variant={variant} className={className} onClick={handleClick}>
        {children}
      </Button>
    );
  }

  return (
    <button type="button" className={className} onClick={handleClick}>
      {children}
    </button>
  );
}
