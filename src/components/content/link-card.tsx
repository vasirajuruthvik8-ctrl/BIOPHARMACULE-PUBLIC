"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function LinkCard({
  href,
  title,
  body,
  icon,
}: {
  href: string;
  title: string;
  body: string;
  icon?: ReactNode;
}) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2, ease: "easeOut" }}>
      <Link
        href={href}
        className="group block rounded-lg border border-border bg-bg p-6 transition-colors hover:border-primary"
      >
        <div className="flex items-start justify-between gap-3">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary [&_svg]:h-5 [&_svg]:w-5">
              {icon}
            </span>
          )}
          <span
            aria-hidden="true"
            className="mt-1.5 text-primary opacity-0 transition-opacity group-hover:opacity-100"
          >
            &rarr;
          </span>
        </div>
        <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-primary">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{body}</p>
      </Link>
    </motion.div>
  );
}
