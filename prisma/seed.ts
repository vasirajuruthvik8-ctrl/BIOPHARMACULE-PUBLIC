import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });



const categories = [
  "Bulk Intermediates",
  "Boronic Acids",
  "Chlorinated Products",
  "Coumarins",
  "Fluorinated Products",
  "Furans",
  "Hydrazines",
  "Hydroquinones",
  "Imidazoles",
  "Indazoles & Indoles",
  "Iodinated Products",
  "Naphthalenes",
  "Oxazoles",
  "Phenols",
  "Picolines",
  "Piperazines",
  "Pyrans",
  "Pyrazines & Pyrazoles",
  "Pyridines & Pyrimidines",
  "Pyrroles",
  "Quinines & Quinolines",
  "Research Organics & Inorganics",
  "Tetrazoles",
  "Thiadiazoles & Thiazoles",
  "Thiophenes",
  "Triazines & Triazoles",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Placeholder catalogue entries so the Products module has real, searchable
// content to demo. Chemistry facts (CAS/formula/MW) are public-domain; specs
// and packing are representative, not confirmed production data.
const products = [
  {
    name: "Phenylboronic Acid",
    productCode: "BP-0001",
    categorySlug: "boronic-acids",
    casNumber: "98-80-6",
    molecularFormula: "C6H7BO2",
    molecularWeight: "121.93 g/mol",
    description:
      "A widely used organoboron reagent for Suzuki–Miyaura cross-coupling reactions, valued in pharmaceutical and agrochemical intermediate synthesis for its stability and reactivity toward aryl halides.",
    applications: "Suzuki coupling reactions; pharmaceutical intermediate synthesis; organic synthesis reagent.",
    specifications: "Purity: ≥98% (HPLC)\nAppearance: White to off-white crystalline powder\nPacking: 1 kg / 25 kg fiber drum",
    keywords: "boronic acid, organoboron, Suzuki coupling, PBA",
  },
  {
    name: "2,4-Dichlorophenol",
    productCode: "BP-0002",
    categorySlug: "chlorinated-products",
    casNumber: "120-83-2",
    molecularFormula: "C6H4Cl2O",
    molecularWeight: "163.00 g/mol",
    description:
      "A chlorinated phenol intermediate used in the synthesis of herbicides, pharmaceuticals, and dye precursors.",
    applications: "Herbicide intermediate; pharmaceutical intermediate; dye and preservative synthesis.",
    specifications: "Purity: ≥99% (GC)\nAppearance: Light tan crystalline solid\nPacking: 25 kg fiber drum",
    keywords: "chlorophenol, DCP, chlorinated intermediate",
  },
  {
    name: "7-Hydroxycoumarin (Umbelliferone)",
    productCode: "BP-0003",
    categorySlug: "coumarins",
    casNumber: "93-35-6",
    molecularFormula: "C9H6O3",
    molecularWeight: "162.14 g/mol",
    description:
      "A naturally occurring coumarin derivative used as a fluorescent intermediate and building block for pharmaceutical and cosmetic actives.",
    applications: "Optical brightener and sunscreen intermediate; pharmaceutical intermediate; fluorescence chemistry.",
    specifications: "Purity: ≥99% (HPLC)\nAppearance: White to pale yellow crystalline powder\nPacking: 1 kg / 25 kg fiber drum",
    keywords: "umbelliferone, coumarin, hydroxycoumarin, fluorescent intermediate",
  },
  {
    name: "4-Fluoroaniline",
    productCode: "BP-0004",
    categorySlug: "fluorinated-products",
    casNumber: "371-40-4",
    molecularFormula: "C6H6FN",
    molecularWeight: "111.12 g/mol",
    description:
      "A fluorinated aniline building block widely used as an intermediate in the synthesis of fluorinated pharmaceuticals and agrochemicals.",
    applications: "Pharmaceutical intermediate; agrochemical intermediate; dye synthesis.",
    specifications: "Purity: ≥99% (GC)\nAppearance: Colorless to light amber liquid\nPacking: 25 kg drum",
    keywords: "fluoroaniline, fluorinated intermediate, fluorine chemistry",
  },
  {
    name: "Furfural",
    productCode: "BP-0005",
    categorySlug: "furans",
    casNumber: "98-01-1",
    molecularFormula: "C5H4O2",
    molecularWeight: "96.08 g/mol",
    description:
      "A furan aldehyde derived from agricultural byproducts, used as a platform chemical and key intermediate for furan-ring derivatives.",
    applications: "Furan derivative synthesis; selective solvent in lubricant refining; resin intermediate.",
    specifications: "Purity: ≥99% (GC)\nAppearance: Colorless to amber liquid, darkens on exposure to air\nPacking: 25 kg / 200 kg drum",
    keywords: "furfural, furan-2-carbaldehyde, furan intermediate",
  },
  {
    name: "Phenylhydrazine",
    productCode: "BP-0006",
    categorySlug: "hydrazines",
    casNumber: "100-63-0",
    molecularFormula: "C6H8N2",
    molecularWeight: "108.14 g/mol",
    description:
      "A hydrazine derivative used extensively as a reagent and intermediate in pyrazolone-based pharmaceutical synthesis and analytical chemistry.",
    applications: "Pharmaceutical intermediate (pyrazolone synthesis); analytical reagent; dye intermediate.",
    specifications: "Purity: ≥98% (titration)\nAppearance: Light yellow to red liquid or crystalline solid\nPacking: 25 kg drum",
    keywords: "phenylhydrazine, hydrazine derivative, pyrazolone intermediate",
  },
  {
    name: "Imidazole",
    productCode: "BP-0007",
    categorySlug: "imidazoles",
    casNumber: "288-32-4",
    molecularFormula: "C3H4N2",
    molecularWeight: "68.08 g/mol",
    description:
      "A five-membered heterocyclic building block central to pharmaceutical and agrochemical synthesis, also used as a curing agent and catalyst.",
    applications: "Pharmaceutical intermediate; agrochemical intermediate; epoxy curing agent; catalysis.",
    specifications: "Purity: ≥99% (GC)\nAppearance: White to off-white crystalline powder\nPacking: 25 kg fiber drum",
    keywords: "imidazole, heterocycle, azole intermediate",
  },
  {
    name: "Piperazine Anhydrous",
    productCode: "BP-0008",
    categorySlug: "piperazines",
    casNumber: "110-85-0",
    molecularFormula: "C4H10N2",
    molecularWeight: "86.14 g/mol",
    description:
      "A saturated diamine heterocycle widely used as a core scaffold in pharmaceutical synthesis, including antihistamines and CNS-active compounds.",
    applications: "Pharmaceutical intermediate (antihistamines, antipsychotics); corrosion inhibitor synthesis; resin curing agent.",
    specifications: "Purity: ≥99% (GC)\nAppearance: White fused crystalline mass or flakes\nPacking: 25 kg fiber drum",
    keywords: "piperazine, diamine, heterocyclic intermediate",
  },
  {
    name: "2-Aminopyridine",
    productCode: "BP-0009",
    categorySlug: "pyridines-and-pyrimidines",
    casNumber: "504-29-0",
    molecularFormula: "C5H6N2",
    molecularWeight: "94.12 g/mol",
    description:
      "An aminopyridine intermediate used in the synthesis of pharmaceuticals, dyes, and rubber-processing chemicals.",
    applications: "Pharmaceutical intermediate; dye intermediate; rubber chemical synthesis.",
    specifications: "Purity: ≥99% (HPLC)\nAppearance: Light tan to brown crystalline solid\nPacking: 25 kg fiber drum",
    keywords: "aminopyridine, pyridine derivative, heterocyclic intermediate",
  },
  {
    name: "Thiophene-2-Carboxylic Acid",
    productCode: "BP-0010",
    categorySlug: "thiophenes",
    casNumber: "527-72-0",
    molecularFormula: "C5H4O2S",
    molecularWeight: "128.15 g/mol",
    description:
      "A thiophene carboxylic acid used as a key building block in the synthesis of thiophene-based pharmaceutical actives.",
    applications: "Pharmaceutical intermediate; heterocyclic building block for API synthesis.",
    specifications: "Purity: ≥98% (HPLC)\nAppearance: White to off-white crystalline powder\nPacking: 1 kg / 25 kg fiber drum",
    keywords: "thiophene, thiophene carboxylic acid, sulfur heterocycle intermediate",
  },
];


const pages = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content: {
      paragraphs: [
        "Our full Privacy Policy will be published here shortly. In the meantime, if you have any questions about how we handle your information, please contact us.",
      ],
    },
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    content: {
      paragraphs: [
        "Our full Terms & Conditions will be published here shortly. In the meantime, if you have any questions about the terms of using this site, please contact us.",
      ],
    },
  },
  {
    slug: "about/profile",
    title: "Our Profile",
    content: {
      paragraphs: [
        "BioPharmacule is a pioneer in the research and synthesis of rare molecules, specialty chemicals and intermediates, with established facilities for custom research, product development, and scale-up.",
        "We operate in a dynamic and flexible environment to fulfill the requirements of global biotech and pharmaceutical companies who rely on our commitment to quality and timely delivery of projects.",
        "Our strength lies in building and nurturing young talent, guided by patrons who have vast experience across both industry and academia.",
      ],
    },
  },
  {
    slug: "about/core-values",
    title: "Core Values",
    content: {
      values: [
        {
          title: "Quality",
          body: "BioPharmacule recognizes that customer project success is directly linked to the quality of the raw material used, so we will never compromise on quality to meet a deadline or save costs.",
        },
        {
          title: "Customer-Focused Initiatives",
          body: "BioPharmacule strives to understand and consistently exceed our customers' evolving needs and expectations.",
        },
        {
          title: "Value-Driven Innovation",
          body: "BioPharmacule strives to build the skills and capabilities that enable us to provide innovative, cost-effective supply chain solutions.",
        },
        {
          title: "Integrity",
          body: "BioPharmacule upholds fairness, integrity, and trust in all of our activities.",
        },
      ],
    },
  },
  {
    slug: "about/core-capabilities",
    title: "Core Capabilities",
    content: {
      capabilities: [
        {
          title: "Custom Research",
          body: "BioPharmacule expedites client research assignments by providing skilled resources on an FTE basis. We share the risk and share the benefit with the client.",
        },
        {
          title: "Custom Synthesis",
          body: "BioPharmacule has expertise in the synthesis of advanced specialty and fine chemicals and intermediates, and can custom-synthesize new chemical entities with superior quality and shorter lead times.",
        },
        {
          title: "Scale-up",
          body: "BioPharmacule's state-of-the-art manufacturing facilities, combined with our expertise, provide stable platforms for production scale-up.",
        },
      ],
    },
  },
  {
    slug: "services/research-development",
    title: "Research & Development",
    content: {
      paragraphs: [
        "R&D is the driving factor of our business, aligned with our corporate philosophy of delivering client value through the introduction of Advanced Chemical Entities (ACE) and continuous process innovation.",
        "Our R&D team is headed by experienced personnel who have worked with various organizations and hold a broad portfolio spanning basic research, process research, analytical research, and scale-up activities.",
        "Our scientific advisory team, drawn from industry and academia, guides us in charting and executing our research plans.",
      ],
    },
  },
  {
    slug: "services/facilities",
    title: "Facilities",
    content: {
      paragraphs: [
        "BioPharmacule has a state-of-the-art laboratory facility equipped with cutting-edge technology platforms suitable for advanced research, process development, and scale-up.",
      ],
      subheading: "The Research and Development Centre is active in:",
      list: [
        "Development of Advanced Chemical Entities (ACE)",
        "Process optimization for existing components",
        "Process stability for scale-up propositions",
      ],
    },
  },
  {
    slug: "services/cro-cmo",
    title: "CRO / CMO",
    content: {
      paragraphs: [
        "Trust based on quality is what we deliver in all our relationships. On this philosophy, BioPharmacule has built trusted relationships with many organizations in their efforts to reduce turnaround in bringing out a new chemical entity or shortening the scale-up process.",
      ],
      sections: [
        {
          title: "Custom Research",
          body: "BioPharmacule has a pool of scientists with rich industry experience who can augment the discovery of New Chemical Entities by assigning dedicated staff on an FTE basis to the engagement, guided by the Project Management Office (PMO) for initial project set-up, ongoing client communication, and risk/opportunity analysis. We practice high ethical standards, including complete confidentiality of client information and communication.",
        },
        {
          title: "Custom Manufacturing",
          body: "BioPharmacule's state-of-the-art laboratory facilities are well equipped to synthesize many advanced chemical components, with the capacity to scale up production. Our experienced staff perform risk assessments and conduct the stability studies necessary for scale-up assignments. This approach to understanding and improving process synthesis has earned many client accolades and long-term manufacturing contracts. Our facilities can accommodate production from kilo to 100-kilo batches.",
        },
      ],
    },
  },
  {
    slug: "services/project-management",
    title: "Project Management",
    content: {
      paragraphs: [
        "BioPharmacule has expertise in end-to-end project delivery with significant cost advantages and quicker turnaround. Our mature supply chain capabilities, coupled with skilled resources, have delivered many projects to high quality standards while keeping budgets well within limits.",
      ],
    },
  },
];


const settings = [
  {
    key: "company.offices",
    value: {
      offices: [
        {
          country: "India",
          name: "Biopharmacule Private Limited",
          addressLines: [
            "G-4, Saadhana Residency, Moosapet",
            "Hyderabad, Telangana",
          ],
          phone: "8121118732",
          email: "sales.india@biopharmacule.com",
          website: "www.biopharmacule.co",
        },
      ],
    },
  },
];


async function seedNavigation() {
  const home = await prisma.navigationItem.create({
    data: { label: "Home", href: "/", order: 0 },
  });

  const about = await prisma.navigationItem.create({
    data: { label: "About", href: "/about", order: 1 },
  });
  await prisma.navigationItem.createMany({
    data: [
      { label: "Profile", href: "/about/profile", order: 0, parentId: about.id },
      { label: "Core Values", href: "/about/core-values", order: 1, parentId: about.id },
      { label: "Core Capabilities", href: "/about/core-capabilities", order: 2, parentId: about.id },
    ],
  });

  const services = await prisma.navigationItem.create({
    data: { label: "Services", href: "/services", order: 2 },
  });
  await prisma.navigationItem.createMany({
    data: [
      { label: "Research & Development", href: "/services/research-development", order: 0, parentId: services.id },
      { label: "Facilities", href: "/services/facilities", order: 1, parentId: services.id },
      { label: "CRO / CMO", href: "/services/cro-cmo", order: 2, parentId: services.id },
      { label: "Project Management", href: "/services/project-management", order: 3, parentId: services.id },
    ],
  });

  await prisma.navigationItem.create({
    data: { label: "Products", href: "/products", order: 3 },
  });
  await prisma.navigationItem.create({
    data: { label: "Contact", href: "/contact", order: 4 },
  });

  return home;
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin user seed.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash, role: "OWNER" },
  });
}

async function seedProducts() {
  for (const p of products) {
    const category = await prisma.category.findUnique({ where: { slug: p.categorySlug } });
    if (!category) {
      console.log(`Skipping ${p.name} — category ${p.categorySlug} not found.`);
      continue;
    }

    const slug = slugify(p.name);
    const mwMatch = p.molecularWeight.match(/[\d.]+/);
    const molecularWeightValue = mwMatch ? parseFloat(mwMatch[0]) : null;

    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: {
        name: p.name,
        slug,
        productCode: p.productCode,
        casNumber: p.casNumber,
        molecularFormula: p.molecularFormula,
        molecularWeight: p.molecularWeight,
        molecularWeightValue,
        description: p.description,
        applications: p.applications,
        specifications: p.specifications,
        keywords: p.keywords,
        seoTitle: `${p.name} (CAS ${p.casNumber}) | BioPharmacule`,
        seoDescription: p.description,
        status: "PUBLISHED",
        categoryId: category.id,
      },
    });
  }
}

async function main() {
  console.log("Seeding categories...");
  for (const name of categories) {
    await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
  }

  console.log("Seeding pages...");
  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: { title: page.title, content: page.content },
      create: page,
    });
  }

  console.log("Seeding settings...");
  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  console.log("Seeding navigation...");
  const existingNav = await prisma.navigationItem.count();
  if (existingNav === 0) {
    await seedNavigation();
  } else {
    console.log("Navigation already seeded, skipping.");
  }

  console.log("Seeding admin user...");
  await seedAdmin();

  console.log("Seeding products...");
  await seedProducts();

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
