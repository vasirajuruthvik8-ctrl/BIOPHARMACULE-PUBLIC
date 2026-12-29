import { siteUrl } from "@/lib/site";

export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BioPharmacule",
    url: siteUrl,
    description:
      "BioPharmacule researches, synthesizes, and manufactures specialty chemicals, pharmaceutical intermediates, and rare molecules for global biotech and pharmaceutical companies.",
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: "sales.india@biopharmacule.com",
        areaServed: "IN",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
