"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, useReducedMotion } from "framer-motion";

/**
 * Ambient molecular bond-graph, scroll-parallaxed and pointer-reactive against
 * the hero's foreground text. Drawn on canvas per the "avoid hand-authored
 * long SVG paths, use canvas for generative graphics" rule — this is a
 * generative, animated scene, not a static illustration or stock asset.
 */
export function HeroField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 60]);

  const pointerXRaw = useMotionValue(0);
  const pointerYRaw = useMotionValue(0);
  const pointerX = useSpring(pointerXRaw, { stiffness: 60, damping: 20, mass: 0.6 });
  const pointerY = useSpring(pointerYRaw, { stiffness: 60, damping: 20, mass: 0.6 });
  const canvasTiltX = useTransform(pointerX, [-0.5, 0.5], reduceMotion ? [0, 0] : [-14, 14]);
  const canvasTiltY = useTransform(pointerY, [-0.5, 0.5], reduceMotion ? [0, 0] : [-10, 10]);
  const glowX = useTransform(pointerX, [-0.5, 0.5], ["20%", "80%"]);
  const glowY = useTransform(pointerY, [-0.5, 0.5], ["20%", "80%"]);

  useEffect(() => {
    if (reduceMotion) return;
    const container = containerRef.current;
    if (!container) return;

    function onPointerMove(e: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      pointerXRaw.set((e.clientX - rect.left) / rect.width - 0.5);
      pointerYRaw.set((e.clientY - rect.top) / rect.height - 0.5);
    }
    function onPointerLeave() {
      pointerXRaw.set(0);
      pointerYRaw.set(0);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduceMotion, pointerXRaw, pointerYRaw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;

    type Node = { x: number; y: number; vx: number; vy: number; r: number };
    let nodes: Node[] = [];

    function resize() {
      const rect = container!.getBoundingClientRect();
      width = canvas!.width = rect.width * devicePixelRatio;
      height = canvas!.height = rect.height * devicePixelRatio;
    }

    function initNodes() {
      nodes = Array.from({ length: 34 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.14,
        r: 1.4 + Math.random() * 1.6,
      }));
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      // White-on-teal now that the hero background is a solid teal gradient
      // rather than a pale neutral -- the old ink/primary tones would nearly
      // disappear against it.
      const lineColor = "#ffffff";
      const nodeColor = "#ffffff";
      const nodeActiveColor = "#f4e6d8"; // amber-soft: a warm highlight pop against teal

      const px = (pointerXRaw.get() + 0.5) * width;
      const py = (pointerYRaw.get() + 0.5) * height;
      const pointerActive = !reduceMotion;

      for (const n of nodes) {
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;

          if (pointerActive) {
            const dx = n.x - px;
            const dy = n.y - py;
            const dist = Math.hypot(dx, dy);
            const radius = 220 * devicePixelRatio;
            if (dist < radius && dist > 0.01) {
              const force = ((radius - dist) / radius) * 0.03;
              n.x += (dx / dist) * force * devicePixelRatio * 10;
              n.y += (dy / dist) * force * devicePixelRatio * 10;
            }
          }
        }
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          const threshold = 190 * devicePixelRatio;
          if (dist < threshold) {
            ctx!.strokeStyle = lineColor;
            ctx!.globalAlpha = (1 - dist / threshold) * 0.3;
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(nodes[i].x, nodes[i].y);
            ctx!.lineTo(nodes[j].x, nodes[j].y);
            ctx!.stroke();
          }
        }
      }

      for (const n of nodes) {
        const dx = n.x - px;
        const dy = n.y - py;
        const near = pointerActive && Math.hypot(dx, dy) < 220 * devicePixelRatio;
        ctx!.globalAlpha = near ? 0.85 : 0.5;
        ctx!.fillStyle = near ? nodeActiveColor : nodeColor;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r * devicePixelRatio, 0, Math.PI * 2);
        ctx!.fill();
      }

      raf = requestAnimationFrame(draw);
    }

    resize();
    initNodes();
    draw();

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, [reduceMotion, pointerXRaw, pointerYRaw]);

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute -inset-1"
        style={{
          background: `radial-gradient(480px circle at ${glowX} ${glowY}, rgba(255,255,255,0.35), transparent 70%)`,
          opacity: reduceMotion ? 0 : 0.55,
        }}
        animate={reduceMotion ? undefined : { scale: [1, 1.12, 1] }}
        transition={reduceMotion ? undefined : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div style={{ y: scrollY }} className="absolute inset-0 h-full w-full">
        <motion.canvas
          ref={canvasRef}
          style={{ x: canvasTiltX, y: canvasTiltY }}
          className="absolute inset-0 h-full w-full"
        />
      </motion.div>
    </div>
  );
}
