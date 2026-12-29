"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, createCustomerSession, destroyCustomerSession } from "@/lib/customer-auth";
import { customerSignupSchema, customerLoginSchema } from "@/lib/validations/customer";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestIdentifier } from "@/lib/request-ip";
import { isHoneypotFilled } from "@/lib/honeypot";
import { combinePhone } from "@/lib/phone";

export async function signup(formData: FormData) {
  // Carried through every error redirect below so a guest who arrived via
  // "Create an account to accept" doesn't lose that link (and their
  // pre-filled name/email) just because one field failed validation.
  const fromInquiryTokenRaw = formData.get("fromInquiryToken");
  const fromInquiryToken =
    typeof fromInquiryTokenRaw === "string" && fromInquiryTokenRaw ? fromInquiryTokenRaw : null;
  const nameRaw = formData.get("name");
  const emailRaw = formData.get("email");
  const retryParams = new URLSearchParams();
  if (fromInquiryToken) retryParams.set("fromInquiry", fromInquiryToken);
  if (typeof nameRaw === "string" && nameRaw) retryParams.set("name", nameRaw);
  if (typeof emailRaw === "string" && emailRaw) retryParams.set("email", emailRaw);

  function redirectWithError(message: string): never {
    retryParams.set("error", message);
    redirect(`/account/signup?${retryParams.toString()}`);
  }

  if (isHoneypotFilled(formData)) {
    redirectWithError("Something went wrong — please try again.");
  }

  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`customer-signup:${identifier}`);
  if (!allowed) {
    redirectWithError("Too many requests — try again shortly.");
  }

  if (!formData.get("agreeTerms")) {
    redirectWithError("You must agree to the Terms & Conditions and Privacy Policy.");
  }

  const parsed = customerSignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    company: formData.get("company"),
    phone: combinePhone(String(formData.get("phoneCountry") || ""), String(formData.get("phoneNumber") || "")),
  });

  if (!parsed.success) {
    redirectWithError(parsed.error.issues[0].message);
  }

  const existing = await prisma.customer.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    redirectWithError("An account with that email already exists.");
  }

  if (parsed.data.phone) {
    const existingPhone = await prisma.customer.findUnique({ where: { phone: parsed.data.phone } });
    if (existingPhone) {
      redirectWithError("An account with that phone number already exists.");
    }
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const customer = await prisma.customer.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      company: parsed.data.company || null,
      phone: parsed.data.phone || null,
    },
  });

  // Any inquiry submitted as a guest under this same email now belongs to a
  // real account, so it shows up in their history instead of staying an
  // orphaned, untracked record.
  await prisma.inquiry.updateMany({
    where: { email: customer.email, customerId: null },
    data: { customerId: customer.id },
  });

  // A guest lands here specifically from "Create an account to accept" on
  // their inquiry page -- link it to the new account now (the updateMany
  // above already covered inquiries under this email generally, but this
  // one's token might not match that email exactly if they signed up under
  // a different address than the inquiry used). Actual acceptance still
  // needs a shipping address, which a brand-new account never has yet, so
  // send them to add one first rather than completing Accept with nothing
  // to ship to.
  let inquiryIdToAccept: string | null = null;
  if (fromInquiryToken) {
    const inquiry = await prisma.inquiry.findUnique({ where: { guestAccessToken: fromInquiryToken } });
    if (inquiry && inquiry.customerResponse === "PENDING") {
      await prisma.inquiry.update({ where: { id: inquiry.id }, data: { customerId: customer.id } });
      inquiryIdToAccept = inquiry.id;
    }
  }

  await createCustomerSession(customer.id);
  redirect(
    inquiryIdToAccept
      ? `/account/addresses/new?returnTo=${encodeURIComponent(`/account/inquiries#inquiry-${inquiryIdToAccept}`)}`
      : "/account",
  );
}

export async function login(formData: FormData) {
  const identifier = await getRequestIdentifier();
  const allowed = await checkRateLimit(`customer-login:${identifier}`);
  if (!allowed) {
    redirect(`/account/login?error=${encodeURIComponent("Too many attempts — try again shortly.")}`);
  }

  const parsed = customerLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect(`/account/login?error=${encodeURIComponent("Enter a valid email and password.")}`);
  }

  const customer = await prisma.customer.findUnique({ where: { email: parsed.data.email } });
  if (!customer || !(await verifyPassword(parsed.data.password, customer.passwordHash))) {
    redirect(`/account/login?error=${encodeURIComponent("Incorrect email or password.")}`);
  }

  await createCustomerSession(customer.id);
  redirect("/account");
}

export async function logout() {
  await destroyCustomerSession();
  revalidatePath("/", "layout");
  redirect("/");
}
