"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type { UnitOfMeasure } from "@/lib/units";
import type { UnitOfMeasure } from "@/lib/units";

export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  quantity: number;
  unit: UnitOfMeasure;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity" | "unit">, quantity: number, unit: UnitOfMeasure) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateUnit: (productId: string, unit: UnitOfMeasure) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
  count: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "biopharmacule.cart";

export function CartProvider({ children, isLoggedIn }: { children: ReactNode; isLoggedIn: boolean }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const wasLoggedIn = useRef(isLoggedIn);

  useEffect(() => {
    // Reading an external system (localStorage, unavailable during SSR) on
    // mount is exactly what an effect is for -- not a derivable-from-props
    // cascading render.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // Carts saved before unit-of-measure support won't have a `unit` field.
      if (raw) {
        const parsed: CartItem[] = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(parsed.map((item) => ({ ...item, unit: item.unit ?? "KG" })));
      }
    } catch {
      // ignore malformed local storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  // Only the logged-in -> logged-out transition clears the cart -- a guest
  // who was never signed in keeps their cart and can still submit a quote
  // request normally.
  useEffect(() => {
    if (wasLoggedIn.current && !isLoggedIn) {
      setItems([]);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    wasLoggedIn.current = isLoggedIn;
  }, [isLoggedIn]);

  function addItem(item: Omit<CartItem, "quantity" | "unit">, quantity: number, unit: UnitOfMeasure) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) {
        // Same unit: accumulate. Different unit: the newest choice wins rather
        // than silently summing mismatched units (e.g. 2 kg + 500 g).
        return prev.map((i) =>
          i.productId === item.productId
            ? i.unit === unit
              ? { ...i, quantity: i.quantity + quantity }
              : { ...i, quantity, unit }
            : i
        );
      }
      return [...prev, { ...item, quantity, unit }];
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }

  function updateUnit(productId: string, unit: UnitOfMeasure) {
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, unit } : i)));
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clear() {
    setItems([]);
  }

  // Number of distinct products, not a sum of quantities -- quantities can now
  // be fractional and span different units, so summing them isn't meaningful.
  const count = items.length;

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQuantity, updateUnit, removeItem, clear, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
