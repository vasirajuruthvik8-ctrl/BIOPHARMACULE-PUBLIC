"use client";

import { useRouter } from "next/navigation";
import { useCart, type UnitOfMeasure } from "@/lib/cart-context";
import { useToast } from "@/lib/toast-context";
import { Button } from "@/components/ui/button";

type ReorderItem = {
  productId: string;
  name: string;
  slug: string;
  quantity: number;
  unit: UnitOfMeasure;
};

export function ReorderButton({ items }: { items: ReorderItem[] }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="secondary"
      className="w-fit"
      onClick={() => {
        for (const item of items) {
          addItem({ productId: item.productId, name: item.name, slug: item.slug }, item.quantity, item.unit);
        }
        showToast(items.length === 1 ? `${items[0].name} added to quote list` : `${items.length} products added to quote list`);
        router.push("/cart");
      }}
    >
      Reorder
    </Button>
  );
}
