import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getNavigationTree } from "@/lib/navigation";
import { getSetting, type CompanyOffices } from "@/lib/settings";

export async function Footer() {
  const [nav, offices] = await Promise.all([
    getNavigationTree(),
    getSetting<CompanyOffices>("company.offices"),
  ]);

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid gap-6 py-6 md:grid-cols-3">
        <div>
          <Image src="/logo.png" alt="BioPharmacule" width={1600} height={320} className="h-8 w-auto" />
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Research, synthesis, and manufacturing of specialty chemicals and pharmaceutical
            intermediates for global biotech and pharmaceutical companies.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Site</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
            {nav.map((item) => {
              // Parent items like "About"/"Services" have no page of their
              // own -- in the header they're a dropdown trigger, not a link.
              // The footer has no dropdown, so send it to the first real
              // sub-page instead of the parent's (nonexistent) href.
              const href = item.children.length > 0 ? item.children[0].href : item.href;
              return (
                <li key={item.id}>
                  <Link href={href} className="text-sm text-ink-soft hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Offices</p>
          <div className="mt-2 flex flex-col gap-2">
            {offices?.offices.map((office) => (
              <div key={office.country} className="text-sm text-ink-soft">
                <p className="font-medium text-ink">{office.country}</p>
                {office.addressLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <a href={`mailto:${office.email}`} className="hover:text-primary">
                  {office.email}
                </a>
              </div>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-3 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} BioPharmacule. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-primary">
              Terms
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
