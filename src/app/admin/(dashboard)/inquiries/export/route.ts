import { prisma } from "@/lib/prisma";
import { toCsv, csvResponse } from "@/lib/csv";
import { buildInquiryWhere, type InquirySearchParams } from "@/lib/inquiry-filters";
import { formatTimestamp } from "@/lib/date-filters";

// Exports exactly what the Inquiries list is currently showing -- same
// filter-building logic as the page, driven by the same query string.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const params: InquirySearchParams = {
    status: url.searchParams.get("status") ?? undefined,
    when: url.searchParams.get("when") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
    q: url.searchParams.get("q") ?? undefined,
    company: url.searchParams.get("company") ?? undefined,
  };

  const inquiries = await prisma.inquiry.findMany({
    where: buildInquiryWhere(params),
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const csv = toCsv(
    ["Name", "Email", "Phone", "Company", "Country", "Status", "Response", "Total Amount", "Received", "Message"],
    inquiries.map((i) => [
      i.name,
      i.email,
      i.phone,
      i.company,
      i.country,
      i.status,
      i.customerResponse,
      i.totalAmount,
      formatTimestamp(i.createdAt),
      i.message,
    ]),
  );

  return csvResponse("inquiries.csv", csv);
}
