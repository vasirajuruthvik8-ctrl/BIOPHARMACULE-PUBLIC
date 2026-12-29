import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/content/whatsapp-button";
import { OrganizationJsonLd } from "@/components/seo/organization-jsonld";
import { InquiryResultToast } from "@/components/content/inquiry-result-toast";
import { siteUrl } from "@/lib/site";
import { CartProvider } from "@/lib/cart-context";
import { ToastProvider } from "@/lib/toast-context";
import { getCurrentCustomer } from "@/lib/customer-auth";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BioPharmacule — Specialty Chemicals & Pharmaceutical Intermediates",
    template: "%s — BioPharmacule",
  },
  description:
    "BioPharmacule researches, synthesizes, and manufactures rare molecules, fine chemicals, specialty chemicals, and pharmaceutical intermediates for global biotech and pharmaceutical companies.",
  openGraph: {
    type: "website",
    siteName: "BioPharmacule",
    title: "BioPharmacule — Specialty Chemicals & Pharmaceutical Intermediates",
    description:
      "Research, synthesis, and manufacturing of rare molecules, fine chemicals, and pharmaceutical intermediates for global biotech and pharmaceutical companies.",
  },
  twitter: {
    card: "summary",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const customer = await getCurrentCustomer();

  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <OrganizationJsonLd />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <ToastProvider>
          <Suspense fallback={null}>
            <InquiryResultToast />
          </Suspense>
          <CartProvider isLoggedIn={Boolean(customer)}>
            <div className="print:hidden">
              <Header
                customerName={customer?.name ?? null}
                customerPrefill={
                  customer
                    ? { name: customer.name, email: customer.email, phone: customer.phone, company: customer.company }
                    : null
                }
              />
            </div>
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <div className="print:hidden">
              <Footer />
            </div>
          </CartProvider>
        </ToastProvider>
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
