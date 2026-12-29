import { prisma } from "@/lib/prisma";

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return (row?.value as T) ?? null;
}

export type CompanyOffice = {
  country: string;
  name: string;
  addressLines: string[];
  phone?: string;
  mobile?: string;
  email: string;
  website: string;
};

export type CompanyOffices = {
  offices: CompanyOffice[];
};

// Shared by every quote-letterhead rendering (admin dashboard, customer
// views, the printable quote page) so they can never show different company
// details for the same underlying Settings data.
export async function getCompanyLetterhead() {
  const offices = await getSetting<CompanyOffices>("company.offices");
  const india = offices?.offices.find((o) => o.country === "India");
  return {
    name: india?.name || "BioPharmacule",
    website: india?.website,
    phone: india?.phone || india?.mobile,
    email: india?.email,
    addressLines: india?.addressLines ?? [],
  };
}

export type Award = {
  name: string;
  issuingBody?: string;
  year?: string;
  fileUrl?: string;
};

export type CompanyAwards = {
  awards: Award[];
};
