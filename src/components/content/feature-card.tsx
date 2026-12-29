"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Dialog } from "@/components/ui/dialog";

type FeatureCardProps = {
  title: string;
  body: string;
  index?: number;
  icon?: ReactNode;
};

export function FeatureCard({ title, body, index, icon }: FeatureCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex h-72 w-full flex-col overflow-hidden rounded-lg border border-border bg-surface p-5 text-left transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <div className="flex items-start justify-between gap-3">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary [&_svg]:h-5 [&_svg]:w-5">
              {icon}
            </span>
          )}
          {typeof index === "number" && (
            <span className="shrink-0 font-mono text-xs text-ink-faint tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
        </div>
        <h3 className="mt-3 text-base font-semibold text-ink line-clamp-2">{title}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-soft">{body}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="block h-px w-8 bg-border transition-all duration-200 group-hover:w-12 group-hover:bg-primary" />
          <span className="text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            Read more
          </span>
        </div>
      </motion.button>

      <Dialog open={open} onClose={() => setOpen(false)} title={title}>
        <p>{body}</p>
      </Dialog>
    </>
  );
}
