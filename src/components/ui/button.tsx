"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "destructive" | "ghost" | "onColor" | "onColorOutline";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:pointer-events-none";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover active:bg-primary-active",
  secondary: "bg-transparent text-primary border border-primary hover:bg-primary-soft",
  destructive: "bg-error text-white hover:opacity-90",
  ghost: "bg-transparent text-ink-soft hover:text-primary hover:bg-bg",
  // For use on bold/colored backgrounds (e.g. the teal hero) where the
  // default primary/secondary variants (navy) wouldn't read clearly.
  onColor: "bg-white text-teal hover:bg-white/90",
  onColorOutline: "bg-transparent text-white border border-white/70 hover:bg-white/10",
};

function classes(variant: ButtonVariant, className: string) {
  return `${base} ${variantClasses[variant]} ${className}`;
}

type ConflictingHandlers =
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration";

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, ConflictingHandlers> & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.12 }}
      className={classes(variant, className)}
      {...props}
    />
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ href, variant = "primary", className = "", children }: ButtonLinkProps) {
  return (
    <motion.div whileTap={{ scale: 0.97 }} transition={{ duration: 0.12 }} className="inline-block">
      <Link href={href} className={classes(variant, className)}>
        {children}
      </Link>
    </motion.div>
  );
}
