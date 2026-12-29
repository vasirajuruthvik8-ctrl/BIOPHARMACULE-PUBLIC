"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { getRequestIdentifier } from "@/lib/request-ip";
import { isHoneypotFilled } from "@/lib/honeypot";
import { combinePhone } from "@/lib/phone";
import { detectCountry } from "@/lib/geo";
import { generateGuestAccessToken } from "@/lib/inquiry-token";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { standaloneInquirySchema } from "@/lib/validations/inquiry";
import { siteUrl } from "@/lib/site";
import { buildRetryParams } from "@/lib/form-retry";

const NOTIFICATION_EMAIL = process.env.INQUIRY_NOTIFICATION_EMAIL || "sales.india@biopharmacule.com";

// A rejected submission previously wiped the whole form -- a bad phone
// number could cost a genuine lead who doesn't bother retyping their whole
// message. Not every one of these fields exists on every form that shares
// this action (Contact has all of them, Quick Inquiry/Request-a-sample
// don't render productId/product/casNumber/quantity), but that's fine --
// buildRetryParams only carries forward fields that were actually present.
const RETRY_FIELDS = [
  "name",
  "company",
  "email",
  "phoneCountry",
  "phoneNumber",
  "country",
  "message",
  "productId",
  "product",
  "casNumber",
  "quantity",
] as const;

export async function submitInquiry(formData: FormData) {
  // Lets callers other than the Contact page (e.g. a "Request a sample"
  // form on a product page) send the visitor back to where they started
  // instead of always landing on /contact. Restricted to same-site relative
  // paths to avoid becoming an open redirect.
  const returnToRaw = formData.get("returnTo");
  const returnTo =
    typeof returnToRaw === "string" && returnToRaw.startsWith("/") && !returnToRaw.startsWith("//")
      ? returnToRaw
      : "/contact";

  // Bots that auto-fill every field trip this and get a fake success --
  // no error message that would tell them to adjust and retry.
  if (isHoneypotFilled(formData)) {
    redirect(`${returnTo}?inquirySent=1`);
  }

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(identifier);
  if (!allowed) {
    redirect(`${returnTo}?inquiryError=` + encodeURIComponent("Too many requests — try again shortly."));
  }

  const turnstileOk = await verifyTurnstile(formData.get("cf-turnstile-response") as string | null);
  if (!turnstileOk) {
    redirect(`${returnTo}?inquiryError=` + encodeURIComponent("Verification failed — please try again."));
  }

  // The visible Country dropdown wins if the visitor picked one; otherwise
  // fall back to the server-side IP detection, so forms that don't render
  // the dropdown (e.g. the Request-a-sample dialog) still get a value.
  const submittedCountry = String(formData.get("country") || "").trim();
  const country = submittedCountry || (await detectCountry()) || "";

  const parsed = standaloneInquirySchema.safeParse({
    name: formData.get("name"),
    company: formData.get("company"),
    email: formData.get("email"),
    phone: combinePhone(String(formData.get("phoneCountry") || ""), String(formData.get("phoneNumber") || "")),
    country,
    message: formData.get("message"),
    // The Contact page's form has no productId field at all -- formData.get
    // returns null for it, which the schema (string | "" | undefined)
    // doesn't accept, so every submission from that form failed validation.
    productId: formData.get("productId") || undefined,
    product: formData.get("product"),
    casNumber: formData.get("casNumber"),
    quantity: formData.get("quantity"),
  });

  if (!parsed.success) {
    const qs = buildRetryParams(formData, RETRY_FIELDS, { inquiryError: parsed.error.issues[0].message });
    redirect(`${returnTo}?${qs.toString()}`);
  }

  const productLine = [
    parsed.data.product ? `Product: ${parsed.data.product}` : null,
    parsed.data.casNumber ? `CAS number: ${parsed.data.casNumber}` : null,
    parsed.data.quantity ? `Quantity: ${parsed.data.quantity}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const fullMessage = productLine ? `${productLine}\n\n${parsed.data.message}` : parsed.data.message;
  const customer = await getCurrentCustomer();

  const inquiry = await prisma.inquiry.create({
    data: {
      name: parsed.data.name,
      company: parsed.data.company || null,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      country: parsed.data.country || null,
      message: fullMessage,
      productId: parsed.data.productId || null,
      customerId: customer?.id,
      guestAccessToken: generateGuestAccessToken(),
    },
  });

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
    subject: `New inquiry from ${inquiry.name}`,
    text: `${contactLines}\n\nMessage:\n${inquiry.message}\n\nView and reply: ${siteUrl}/admin/inquiries/${inquiry.id}`,
  });

  redirect(`${returnTo}?inquirySent=1`);
}
