"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { isHoneypotFilled } from "@/lib/honeypot";
import { notifyAdminOfCustomerActivity } from "@/lib/inquiry-notify";

async function getInquiryByToken(token: string) {
  const inquiry = await prisma.inquiry.findUnique({ where: { guestAccessToken: token } });
  if (!inquiry) redirect("/");
  return inquiry;
}

function revalidateGuestPaths(token: string, inquiryId: string) {
  revalidatePath(`/inquiry/${token}`);
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath("/admin/inquiries");
}

export async function replyToInquiryAsGuest(token: string, formData: FormData) {
  const inquiry = await getInquiryByToken(token);

  if (isHoneypotFilled(formData)) redirect(`/inquiry/${token}?sent=1`);

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`guest-inquiry-reply:${identifier}`);
  if (!allowed) {
    redirect(`/inquiry/${token}?error=${encodeURIComponent("Too many requests — try again shortly.")}`);
  }

  const body = String(formData.get("body") || "").trim();
  if (!body) {
    redirect(`/inquiry/${token}?error=${encodeURIComponent("Message can't be empty.")}`);
  }

  await prisma.inquiryMessage.create({
    data: { inquiryId: inquiry.id, sender: "CUSTOMER", senderName: inquiry.name, body },
  });

  await notifyAdminOfCustomerActivity(inquiry, `${inquiry.name} replied:\n\n${body}`);

  revalidateGuestPaths(token, inquiry.id);
  redirect(`/inquiry/${token}?sent=1`);
}

// Guests can't accept without an account -- see the signup flow in
// src/app/account/actions.ts, which links/accepts the inquiry once they
// create one. Decline doesn't commit to an order, so it stays open here.
export async function declineInquiryAsGuest(token: string) {
  const inquiry = await getInquiryByToken(token);

  await prisma.inquiry.update({ where: { id: inquiry.id }, data: { customerResponse: "DECLINED" } });
  await notifyAdminOfCustomerActivity(inquiry, `${inquiry.name} declined the quote.`);

  revalidateGuestPaths(token, inquiry.id);
}
