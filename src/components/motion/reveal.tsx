"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li";
};

export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const reduceMotion = useReducedMotion();

  const variants: Variants = reduceMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
        },
      };

  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
    >
      {children}
    </MotionTag>
  );
}

type SlideRevealProps = {
  children: ReactNode;
  direction?: "left" | "right";
  delay?: number;
  className?: string;
};

/**
 * A bolder alternative to Reveal — cards slide in from the side with a
 * slight 3D tilt rather than just fading up. Perspective lives on the
 * outer (static) wrapper since CSS perspective only affects descendants,
 * not the element it's set on.
 */
export function SlideReveal({ children, direction = "left", delay = 0, className }: SlideRevealProps) {
  const reduceMotion = useReducedMotion();
  const x = direction === "left" ? -56 : 56;
  const rotateY = direction === "left" ? -10 : 10;

  const variants: Variants = reduceMotion
    ? { hidden: { opacity: 1, x: 0, rotateY: 0 }, visible: { opacity: 1, x: 0, rotateY: 0 } }
    : {
        hidden: { opacity: 0, x, rotateY },
        visible: {
          opacity: 1,
          x: 0,
          rotateY: 0,
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
        },
      };

  return (
    <div className={className} style={{ perspective: 1000 }}>
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={variants}
        style={{ transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  as?: "div" | "ul";
}) {
  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger } },
  };

  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={container}
    >
      {children}
    </MotionTag>
  );
}
