"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  notifyCustomerOfReply,
  notifyApproversOfPendingQuote,
  notifyDrafterOfApproval,
  notifyDrafterOfRejection,
} from "@/lib/inquiry-notify";
import { quoteReference } from "@/lib/quote-reference";
import { buildRetryParams } from "@/lib/form-retry";
import { quoteNeedsApproval } from "@/lib/roles";
import { logAudit } from "@/lib/audit";
import { requireCoFounderOrOwner } from "@/lib/require-owner";

const VALID_STATUSES = ["NEW", "IN_PROGRESS", "ORDERED", "RESOLVED", "CLOSED"];

export async function updateInquiryStatus(id: string, formData: FormData) {
  const status = formData.get("status");
  if (typeof status !== "string" || !VALID_STATUSES.includes(status)) return;

  await prisma.inquiry.update({
    where: { id },
    data: { status: status as "NEW" | "IN_PROGRESS" | "ORDERED" | "RESOLVED" | "CLOSED" },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
}

export async function bulkUpdateInquiryStatus(formData: FormData) {
  const ids = formData.getAll("ids").map(String).filter(Boolean);
  const status = formData.get("status");
  if (ids.length === 0 || typeof status !== "string" || !VALID_STATUSES.includes(status)) return;

  await prisma.inquiry.updateMany({
    where: { id: { in: ids } },
    data: { status: status as "NEW" | "IN_PROGRESS" | "ORDERED" | "RESOLVED" | "CLOSED" },
  });

  revalidatePath("/admin/inquiries");
  for (const id of ids) revalidatePath(`/admin/inquiries/${id}`);
}

export async function setTotalAmount(id: string, formData: FormData) {
  const totalAmountRaw = formData.get("totalAmount");
  const totalAmount = typeof totalAmountRaw === "string" && totalAmountRaw !== "" ? Number(totalAmountRaw) : null;

  if (totalAmount !== null && (Number.isNaN(totalAmount) || totalAmount < 0)) return;

  await prisma.inquiry.update({
    where: { id },
    data: { totalAmount },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/account");
}

export async function addPayment(id: string, formData: FormData) {
  const amountRaw = formData.get("amount");
  const paidAtRaw = formData.get("paidAt");
  const note = String(formData.get("note") || "");

  if (typeof amountRaw !== "string" || amountRaw === "") return;
  const amount = Number(amountRaw);
  if (Number.isNaN(amount) || amount <= 0) return;

  const paidAt = typeof paidAtRaw === "string" && paidAtRaw !== "" ? new Date(paidAtRaw) : new Date();

  await prisma.payment.create({
    data: { inquiryId: id, amount, note: note || null, paidAt },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/account");
}

export async function updatePayment(inquiryId: string, paymentId: string, formData: FormData) {
  const amountRaw = formData.get("amount");
  const paidAtRaw = formData.get("paidAt");
  const note = String(formData.get("note") || "");

  if (typeof amountRaw !== "string" || amountRaw === "") return;
  const amount = Number(amountRaw);
  if (Number.isNaN(amount) || amount <= 0) return;

  const paidAt = typeof paidAtRaw === "string" && paidAtRaw !== "" ? new Date(paidAtRaw) : new Date();

  await prisma.payment.update({
    where: { id: paymentId },
    data: { amount, note: note || null, paidAt },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/account");
}

export async function deletePayment(inquiryId: string, paymentId: string) {
  await prisma.payment.delete({ where: { id: paymentId } });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/account");
}

const REPLY_RETRY_FIELDS = ["quotedAmount", "terms", "notes"] as const;

export async function replyToInquiry(id: string, formData: FormData) {
  const quotedAmountRaw = String(formData.get("quotedAmount") || "").trim();
  const terms = String(formData.get("terms") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  let quotedAmount: number | null = null;
  if (quotedAmountRaw) {
    quotedAmount = Number(quotedAmountRaw);
    if (Number.isNaN(quotedAmount) || quotedAmount < 0) {
      const qs = buildRetryParams(formData, REPLY_RETRY_FIELDS, { error: "Enter a valid amount." });
      redirect(`/admin/inquiries/${id}?${qs.toString()}`);
    }
  }
  if (quotedAmount === null && !terms && !notes) {
    const qs = buildRetryParams(formData, REPLY_RETRY_FIELDS, {
      error: "Enter an amount, terms, a note, or some combination.",
    });
    redirect(`/admin/inquiries/${id}?${qs.toString()}`);
  }

  const session = await auth();
  const me = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, role: true } })
    : null;
  const senderName = me ? me.name || me.email || "BioPharmacule" : "BioPharmacule";

  const inquiry = await prisma.inquiry.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, customerId: true, guestAccessToken: true },
  });
  if (!inquiry) redirect("/admin/inquiries");

  // Move a fresh inquiry into "in progress" as soon as anyone replies --
  // even a drafted-but-not-yet-approved quote means someone is working it.
  await prisma.inquiry.updateMany({
    where: { id, status: "NEW" },
    data: { status: "IN_PROGRESS" },
  });

  // Managerial and Staff Admin can draft a quote, but the price is a call
  // for Owner/Co-founder -- their draft lands PENDING, invisible to the
  // customer, until one of those two reviews it.
  if (me && quoteNeedsApproval(me.role)) {
    const message = await prisma.inquiryMessage.create({
      data: {
        inquiryId: id,
        sender: "ADMIN",
        senderName,
        senderRole: me.role,
        quotedAmount,
        terms: terms || null,
        body: notes,
        approvalStatus: "PENDING",
        draftedByName: senderName,
        draftedByRole: me.role,
        draftedByEmail: me.email,
      },
    });

    await logAudit(me, "Submitted quote for approval", inquiry.name);

    const approvers = await prisma.user.findMany({
      where: { role: { in: ["OWNER", "CO_FOUNDER"] } },
      select: { name: true, email: true },
    });
    await notifyApproversOfPendingQuote(approvers, inquiry, senderName);

    revalidatePath(`/admin/inquiries/${id}`);
    revalidatePath("/admin/inquiries");
    revalidatePath("/admin/approvals");
    redirect(`/admin/inquiries/${id}?submitted=1&messageId=${message.id}`);
  }

  const message = await prisma.inquiryMessage.create({
    data: { inquiryId: id, sender: "ADMIN", senderName, senderRole: me?.role, quotedAmount, terms: terms || null, body: notes },
  });
  // The reference embeds the message's own id, so it can only be computed
  // once the row (and its real id) exists -- a quick follow-up write rather
  // than a second round trip elsewhere.
  await prisma.inquiryMessage.update({
    where: { id: message.id },
    data: { quoteReference: quoteReference(message.id, message.createdAt) },
  });

  // A quoted amount is the authoritative total going forward -- keeps the
  // conversation and the Payments section from ever showing two different
  // numbers for the same inquiry.
  if (quotedAmount !== null) {
    await prisma.inquiry.update({ where: { id }, data: { totalAmount: quotedAmount } });
  }

  // Neither the quoted figure nor the payment/delivery terms go in the
  // plain-text email -- email isn't a secure channel (forwarded, cached,
  // seen on a shared inbox), and the whole point of the letterheaded PDF is
  // that commercial detail only reaches the customer through the
  // access-controlled view/download link below.
  const emailBody = [
    quotedAmount !== null || terms ? "We've prepared a quote for your inquiry — view it using the link below." : null,
    notes || null,
  ]
    .filter(Boolean)
    .join("\n\n");
  await notifyCustomerOfReply(inquiry, emailBody);

  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/admin/inquiries");
  revalidatePath("/account/inquiries");
  revalidatePath("/account/orders");
  if (!inquiry.customerId) revalidatePath(`/inquiry/${inquiry.guestAccessToken}`);

  redirect(`/admin/inquiries/${id}?sent=1`);
}

const APPROVAL_RETRY_FIELDS = ["quotedAmount", "terms", "notes"] as const;

// Owner/Co-founder only. Can edit the drafted amount/terms/notes before
// sending -- whatever goes out is what gets recorded, and the approver
// becomes the quote's sender/signer of record since they're the one
// accountable for the final numbers.
export async function approveQuote(messageId: string, formData: FormData) {
  const me = await requireCoFounderOrOwner();

  const message = await prisma.inquiryMessage.findUnique({
    where: { id: messageId },
    include: { inquiry: { select: { id: true, name: true, email: true, customerId: true, guestAccessToken: true } } },
  });
  if (!message || message.approvalStatus !== "PENDING") redirect("/admin/approvals");

  const quotedAmountRaw = String(formData.get("quotedAmount") || "").trim();
  const terms = String(formData.get("terms") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  let quotedAmount: number | null = null;
  if (quotedAmountRaw) {
    quotedAmount = Number(quotedAmountRaw);
    if (Number.isNaN(quotedAmount) || quotedAmount < 0) {
      const qs = buildRetryParams(formData, APPROVAL_RETRY_FIELDS, { error: "Enter a valid amount.", messageId });
      redirect(`/admin/inquiries/${message.inquiryId}?${qs.toString()}`);
    }
  }
  if (quotedAmount === null && !terms && !notes) {
    const qs = buildRetryParams(formData, APPROVAL_RETRY_FIELDS, {
      error: "Enter an amount, terms, a note, or some combination.",
      messageId,
    });
    redirect(`/admin/inquiries/${message.inquiryId}?${qs.toString()}`);
  }

  const approverName = me.name || me.email;

  await prisma.inquiryMessage.update({
    where: { id: messageId },
    data: {
      quotedAmount,
      terms: terms || null,
      body: notes,
      senderName: approverName,
      senderRole: me.role,
      approvalStatus: "APPROVED",
      reviewedByName: approverName,
      reviewedByRole: me.role,
      reviewedAt: new Date(),
      quoteReference: quoteReference(messageId, message.createdAt),
    },
  });

  if (quotedAmount !== null) {
    await prisma.inquiry.update({ where: { id: message.inquiryId }, data: { totalAmount: quotedAmount } });
  }

  const emailBody = [
    quotedAmount !== null || terms ? "We've prepared a quote for your inquiry — view it using the link below." : null,
    notes || null,
  ]
    .filter(Boolean)
    .join("\n\n");
  await notifyCustomerOfReply(message.inquiry, emailBody);

  if (message.draftedByEmail && message.draftedByEmail !== me.email) {
    await notifyDrafterOfApproval({ name: message.draftedByName, email: message.draftedByEmail }, message.inquiry, approverName);
  }

  await logAudit(me, "Approved quote", `${message.inquiry.name} (drafted by ${message.draftedByName ?? "unknown"})`);

  revalidatePath(`/admin/inquiries/${message.inquiryId}`);
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/approvals");
  revalidatePath("/account/inquiries");
  revalidatePath("/account/orders");
  if (!message.inquiry.customerId) revalidatePath(`/inquiry/${message.inquiry.guestAccessToken}`);

  redirect(`/admin/inquiries/${message.inquiryId}?sent=1`);
}

// Owner/Co-founder only. Nothing reaches the customer -- the drafter gets
// the reason back so they can fix it and submit a new one.
export async function rejectQuote(messageId: string, formData: FormData) {
  const me = await requireCoFounderOrOwner();

  const message = await prisma.inquiryMessage.findUnique({
    where: { id: messageId },
    include: { inquiry: { select: { id: true, name: true } } },
  });
  if (!message || message.approvalStatus !== "PENDING") redirect("/admin/approvals");

  const reason = String(formData.get("reason") || "").trim();
  if (!reason) {
    redirect(`/admin/inquiries/${message.inquiryId}?error=${encodeURIComponent("A reason is required to reject a quote.")}`);
  }

  const rejecterName = me.name || me.email;

  await prisma.inquiryMessage.update({
    where: { id: messageId },
    data: {
      approvalStatus: "REJECTED",
      rejectionNote: reason,
      reviewedByName: rejecterName,
      reviewedByRole: me.role,
      reviewedAt: new Date(),
    },
  });

  if (message.draftedByEmail) {
    await notifyDrafterOfRejection(
      { name: message.draftedByName, email: message.draftedByEmail },
      message.inquiry,
      rejecterName,
      reason,
    );
  }

  await logAudit(me, "Rejected quote", `${message.inquiry.name} (drafted by ${message.draftedByName ?? "unknown"})`);

  revalidatePath(`/admin/inquiries/${message.inquiryId}`);
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/approvals");

  redirect(`/admin/inquiries/${message.inquiryId}?rejected=1`);
}

// Dismisses the "same email, different company" flag for this inquiry. A
// note is required -- it's the record of why an admin judged it fine (e.g.
// "confirmed reseller for two brands") rather than a silent one-click clear.
export async function resolveCompanyFlag(id: string, formData: FormData) {
  const note = String(formData.get("note") || "").trim();
  if (!note) return;

  const session = await auth();
  const me = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true } })
    : null;

  await prisma.inquiry.update({
    where: { id },
    data: {
      companyFlagNote: note,
      companyFlagResolvedAt: new Date(),
      companyFlagResolvedBy: me ? me.name || me.email : "Unknown admin",
    },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
}
