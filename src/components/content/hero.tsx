"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Container } from "@/components/ui/container";
import { HeroField } from "./hero-field";

// Three.js/WebGL only -- lazy-loaded client-side so it never enters the
// server bundle or blocks first paint of the hero text.
const MoleculeScene = dynamic(() => import("./molecule-scene").then((m) => m.MoleculeScene), { ssr: false });

type HeroProps = {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function Hero({ eyebrow, title, description, actions }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const rise = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 };

  const words = title.split(" ");
  const wordContainer: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.055, delayChildren: 0.08 } },
  };
  const wordUp: Variants = reduceMotion
    ? { hidden: { y: 0 }, visible: { y: 0 } }
    : {
        hidden: { y: "110%" },
        visible: { y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
      };

  return (
    <div className="relative overflow-hidden border-b border-teal-hover bg-gradient-to-br from-teal to-teal-hover">
      <HeroField />

      <Container className="relative pt-9 pb-10 sm:pt-11 sm:pb-12">
        <div className="max-w-2xl">
          {eyebrow && (
            <motion.p
              initial={rise}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono text-xs font-semibold uppercase tracking-wide text-white/85"
            >
              {eyebrow}
            </motion.p>
          )}

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={wordContainer}
            className="mt-3 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white text-balance sm:text-5xl"
          >
            {words.map((word, i) => (
              <span key={i} className="mr-[0.28em] inline-block overflow-hidden align-bottom">
                <motion.span variants={wordUp} className="inline-block">
                  {word}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={rise}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-lg leading-relaxed text-white/80"
          >
            {description}
          </motion.p>
          {actions && (
            <motion.div
              initial={rise}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {actions}
            </motion.div>
          )}
        </div>

        <div className="pointer-events-none absolute right-0 top-1/2 hidden h-64 w-64 -translate-y-1/2 lg:block xl:h-80 xl:w-80">
          <MoleculeScene />
        </div>
      </Container>
    </div>
  );
}
