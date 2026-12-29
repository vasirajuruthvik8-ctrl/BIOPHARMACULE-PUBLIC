"use client";

import { useEffect } from "react";

// Landing here from an email deep-link (#inquiry-<id>) should open that
// inquiry's collapsed Conversation section and bring it into view --
// otherwise the customer lands on a list of possibly many inquiries with no
// indication which one the email was even about.
export function ScrollToHash() {
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const target = document.getElementById(hash);
    if (!target) return;

    const details = target.querySelector<HTMLDetailsElement>("details");
    if (details) details.open = true;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return null;
}
