import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/content/page-header";
import { CartView } from "@/components/content/cart-view";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { detectCountry } from "@/lib/geo";

export const metadata: Metadata = {
  title: "Your Quote List",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const [customer, detectedCountry] = await Promise.all([getCurrentCustomer(), detectCountry()]);

  return (
    <>
      <PageHeader eyebrow="Quote Request" title="Your quote list" />
      <Container className="py-4 sm:py-5">
        <CartView
          defaultValues={
            customer
              ? { name: customer.name, email: customer.email, company: customer.company ?? "", phone: customer.phone ?? "" }
              : undefined
          }
          detectedCountry={detectedCountry}
        />
      </Container>
    </>
  );
}
