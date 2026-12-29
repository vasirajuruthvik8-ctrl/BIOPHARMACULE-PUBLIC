"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { notifyAdminOfCustomerActivity } from "@/lib/inquiry-notify";

async function getOwnedInquiry(inquiryId: string) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
  if (!inquiry || inquiry.customerId !== customer.id) redirect("/account/inquiries");

  return { customer, inquiry };
}

function revalidateInquiryPaths(inquiryId: string) {
  revalidatePath("/account/inquiries");
  revalidatePath("/account/orders");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/admin/inquiries");
}

export async function replyToInquiryAsCustomer(inquiryId: string, formData: FormData) {
  const { customer, inquiry } = await getOwnedInquiry(inquiryId);

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`customer-inquiry-reply:${identifier}`);
  if (!allowed) {
    redirect("/account/inquiries?error=" + encodeURIComponent("Too many requests — try again shortly."));
  }

  const body = String(formData.get("body") || "").trim();
  if (!body) {
    redirect("/account/inquiries?error=" + encodeURIComponent("Message can't be empty."));
  }

  await prisma.inquiryMessage.create({
    data: { inquiryId, sender: "CUSTOMER", senderName: customer.name, body },
  });

  await notifyAdminOfCustomerActivity(inquiry, `${customer.name} replied:\n\n${body}`);

  revalidateInquiryPaths(inquiryId);
  redirect("/account/inquiries?sent=1");
}

export async function acceptInquiry(inquiryId: string, formData: FormData) {
  const { customer, inquiry } = await getOwnedInquiry(inquiryId);

  const addressId = String(formData.get("addressId") || "").trim();
  const address = addressId ? await prisma.address.findUnique({ where: { id: addressId } }) : null;
  if (!address || address.customerId !== customer.id) {
    redirect(`/account/inquiries?error=${encodeURIComponent("Select a shipping address to accept.")}`);
  }

  const agreedName = String(formData.get("agreedName") || "").trim();
  const agreed = formData.get("agree") === "on";
  if (!agreedName || !agreed) {
    redirect(
      `/account/inquiries?error=${encodeURIComponent("Type your full name and confirm you agree to accept this quotation.")}`,
    );
  }

  // Re-derived server-side, not trusted from the form -- what the customer
  // actually agreed to is whatever the latest real quote says, not whatever
  // amount/terms a tampered request might claim.
  const latestQuote = await prisma.inquiryMessage.findFirst({
    where: {
      inquiryId,
      sender: "ADMIN",
      AND: [
        { OR: [{ approvalStatus: null }, { approvalStatus: "APPROVED" }] },
        { OR: [{ quotedAmount: { not: null } }, { terms: { not: null } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
  });

  await prisma.inquiry.update({
    where: { id: inquiryId },
    data: {
      customerResponse: "ACCEPTED",
      shippingAddressId: addressId,
      agreementAcceptedByName: agreedName,
      agreementAcceptedAt: new Date(),
      agreementAcceptedIp: await getRequestIdentifier(),
      agreementQuoteReference: latestQuote?.quoteReference ?? null,
      agreementQuotedAmount: latestQuote?.quotedAmount ?? null,
      agreementTerms: latestQuote?.terms ?? null,
    },
  });
  await notifyAdminOfCustomerActivity(inquiry, `${customer.name} accepted the quote.`);

  revalidateInquiryPaths(inquiryId);
}

export async function declineInquiry(inquiryId: string) {
  const { customer, inquiry } = await getOwnedInquiry(inquiryId);

  await prisma.inquiry.update({ where: { id: inquiryId }, data: { customerResponse: "DECLINED" } });
  await notifyAdminOfCustomerActivity(inquiry, `${customer.name} declined the quote.`);

  revalidateInquiryPaths(inquiryId);
}
