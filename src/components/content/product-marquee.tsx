"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";

type MarqueeProduct = {
  id: string;
  slug: string;
  name: string;
  casNumber: string | null;
  description: string;
  category: { name: string };
};

function ProductCard({ product }: { product: MarqueeProduct }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block w-72 shrink-0 rounded-lg border border-transparent bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <p className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">{product.category.name}</p>
      <h3 className="mt-1 text-base font-semibold text-ink group-hover:text-primary">{product.name}</h3>
      {product.casNumber && <p className="mt-1 font-mono text-xs text-ink-faint">CAS {product.casNumber}</p>}
      <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{product.description}</p>
    </Link>
  );
}

/**
 * Continuously scrolling belt, not a fixed grid -- grows automatically as
 * products are added, no layout change needed. Falls back to a plain
 * horizontally-scrollable (non-animated) strip under prefers-reduced-motion.
 */
export function ProductMarquee({ products }: { products: MarqueeProduct[] }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div className="-mx-4 flex gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
      <div className="animate-marquee flex w-max gap-5 hover:[animation-play-state:paused]">
        {[...products, ...products].map((product, i) => (
          <ProductCard key={`${product.id}-${i}`} product={product} />
        ))}
      </div>
    </div>
  );
}
