import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      aria-label="BioPharmacule — Home"
    >
      <Image src="/logo.png" alt="BioPharmacule" width={1600} height={320} className="h-9 w-auto lg:h-12" priority />
    </Link>
  );
}
