"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonVariant } from "./button";

/**
 * Drop-in replacement for <Button type="submit"> inside a <form action={...}>.
 * useFormStatus only sees the pending state of the nearest parent <form>, which
 * is why this has to be its own component rather than inlined in the page.
 */
export function SubmitButton({
  children,
  pendingText = "Please wait…",
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: ButtonVariant;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {pending ? pendingText : children}
    </Button>
  );
}
