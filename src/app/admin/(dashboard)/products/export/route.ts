import { prisma } from "@/lib/prisma";
import { toCsv, csvResponse } from "@/lib/csv";

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { updatedAt: "desc" },
    include: { category: true },
  });

  const csv = toCsv(
    ["Name", "Product Code", "Category", "CAS Number", "Molecular Formula", "Status", "Slug", "Last Updated"],
    products.map((p) => [
      p.name,
      p.productCode,
      p.category.name,
      p.casNumber,
      p.molecularFormula,
      p.status,
      p.slug,
      p.updatedAt.toISOString(),
    ]),
  );

  return csvResponse("products.csv", csv);
}
