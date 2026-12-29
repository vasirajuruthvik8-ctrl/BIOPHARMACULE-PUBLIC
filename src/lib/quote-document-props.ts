import { UNIT_LABEL } from "@/lib/units";
import type { Address, UnitOfMeasure } from "@/generated/prisma/client";
import type { QuoteDocumentItem, QuoteDocumentShipTo } from "@/components/content/quote-document";

type ItemsSource = {
  items: { quantity: number; unit: UnitOfMeasure; product: { name: string } }[];
  product: { name: string } | null;
};

// Shared by every inline/print rendering of the full quote document so they
// can never disagree on how a line item or the ship-to block is built from
// the same underlying Inquiry data.
export function buildQuoteDocumentItems(inquiry: ItemsSource): QuoteDocumentItem[] {
  if (inquiry.items.length > 0) {
    return inquiry.items.map((item) => ({ name: item.product.name, note: `${item.quantity} ${UNIT_LABEL[item.unit]}` }));
  }
  if (inquiry.product) return [{ name: inquiry.product.name }];
  return [];
}

export function buildQuoteDocumentShipTo(address: Address | null): QuoteDocumentShipTo | null {
  if (!address) return null;
  return {
    label: address.label,
    contactName: address.contactName,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
  };
}
