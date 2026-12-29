"use server";

import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { cartSubmitSchema, type contactFieldsSchema } from "@/lib/validations/inquiry";
import { UNIT_LABEL } from "@/lib/units";
import { detectCountry } from "@/lib/geo";
import { generateGuestAccessToken } from "@/lib/inquiry-token";
import { siteUrl } from "@/lib/site";
import type { z } from "zod";
import type { CartItem } from "@/lib/cart-context";

type Contact = z.infer<typeof contactFieldsSchema>;

const NOTIFICATION_EMAIL = process.env.INQUIRY_NOTIFICATION_EMAIL || "sales.india@biopharmacule.com";

export async function submitCart(contact: Contact, items: CartItem[], honeypotFilled: boolean) {
  // Bots that auto-fill every field trip this and get a fake success -- no
  // error message that would tell them to adjust and retry.
  if (honeypotFilled) {
    return { success: true as const, inquiryId: "" };
  }

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(identifier);
  if (!allowed) {
    return { success: false as const, error: "Too many requests — please try again in a few minutes." };
  }

  const country = contact.country || (await detectCountry()) || "";

  const parsed = cartSubmitSchema.safeParse({
    contact: { ...contact, country },
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, unit: i.unit })),
  });

  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0].message };
  }

  const customer = await getCurrentCustomer();

  const inquiry = await prisma.inquiry.create({
    data: {
      name: parsed.data.contact.name,
      company: parsed.data.contact.company || null,
      email: parsed.data.contact.email,
      phone: parsed.data.contact.phone || null,
      country: parsed.data.contact.country || null,
      message: parsed.data.contact.message || "(Submitted via cart — see line items)",
      customerId: customer?.id,
      guestAccessToken: generateGuestAccessToken(),
      items: {
        create: parsed.data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
        })),
      },
    },
    include: { items: { include: { product: true } } },
  });

  const lines = inquiry.items
    .map((i) => `- ${i.product.name} x${i.quantity} ${UNIT_LABEL[i.unit]}`)
    .join("\n");
  const contactLines = [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone: ${inquiry.phone}` : null,
    inquiry.company ? `Company: ${inquiry.company}` : null,
    inquiry.country ? `Country: ${inquiry.country}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  await sendEmail({
    to: NOTIFICATION_EMAIL,
    subject: `New quote request from ${inquiry.name}`,
    text: `${contactLines}\n\nRequested products:\n${lines}\n\nMessage: ${inquiry.message}\n\nView and reply: ${siteUrl}/admin/inquiries/${inquiry.id}`,
  });

  return { success: true as const, inquiryId: inquiry.id };
}
