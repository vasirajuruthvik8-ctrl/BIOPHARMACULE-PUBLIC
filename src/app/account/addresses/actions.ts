"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { addressSchema } from "@/lib/validations/address";
import { combinePhone } from "@/lib/phone";
import { buildRetryParams } from "@/lib/form-retry";

function parseForm(formData: FormData) {
  return addressSchema.safeParse({
    label: formData.get("label"),
    contactName: formData.get("contactName"),
    contactPhone: combinePhone(String(formData.get("phoneCountry") || ""), String(formData.get("phoneNumber") || "")),
    line1: formData.get("line1"),
    line2: formData.get("line2"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
    country: formData.get("country"),
    isDefault: formData.get("isDefault") === "on",
  });
}

const RETRY_FIELDS = [
  "label",
  "contactName",
  "phoneCountry",
  "phoneNumber",
  "line1",
  "line2",
  "city",
  "state",
  "postalCode",
  "country",
] as const;

function addressRetryParams(formData: FormData, error: string): URLSearchParams {
  const params = buildRetryParams(formData, RETRY_FIELDS, { error });
  if (formData.get("isDefault") === "on") params.set("isDefault", "1");
  return params;
}

async function getOwnedAddress(id: string) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");
  const address = await prisma.address.findUnique({ where: { id } });
  if (!address || address.customerId !== customer.id) redirect("/account/addresses");
  return { customer, address };
}

export async function createAddress(formData: FormData) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  // Restricted to same-site relative paths (same guard as submitInquiry's
  // returnTo) so this can't become an open redirect.
  const returnToRaw = formData.get("returnTo");
  const returnTo =
    typeof returnToRaw === "string" && returnToRaw.startsWith("/") && !returnToRaw.startsWith("//")
      ? returnToRaw
      : null;

  const parsed = parseForm(formData);
  if (!parsed.success) {
    const qs = addressRetryParams(formData, parsed.error.issues[0].message);
    if (returnTo) qs.set("returnTo", returnTo);
    redirect(`/account/addresses/new?${qs.toString()}`);
  }

  const { isDefault, ...rest } = parsed.data;

  if (isDefault) {
    await prisma.address.updateMany({ where: { customerId: customer.id }, data: { isDefault: false } });
  }

  // A customer's very first saved address is always the default -- nothing
  // to compare it against yet.
  const existingCount = await prisma.address.count({ where: { customerId: customer.id } });

  await prisma.address.create({
    data: { ...rest, line2: rest.line2 || null, customerId: customer.id, isDefault: Boolean(isDefault) || existingCount === 0 },
  });

  revalidatePath("/account/addresses");
  revalidatePath("/account/inquiries");
  redirect(returnTo ?? "/account/addresses");
}

export async function updateAddress(id: string, formData: FormData) {
  const { customer } = await getOwnedAddress(id);

  const parsed = parseForm(formData);
  if (!parsed.success) {
    const qs = addressRetryParams(formData, parsed.error.issues[0].message);
    redirect(`/account/addresses/${id}/edit?${qs.toString()}`);
  }

  const { isDefault, ...rest } = parsed.data;

  if (isDefault) {
    await prisma.address.updateMany({ where: { customerId: customer.id, NOT: { id } }, data: { isDefault: false } });
  }

  await prisma.address.update({
    where: { id },
    data: { ...rest, line2: rest.line2 || null, isDefault: Boolean(isDefault) },
  });

  revalidatePath("/account/addresses");
  redirect("/account/addresses");
}

export async function deleteAddress(id: string) {
  await getOwnedAddress(id);
  await prisma.address.delete({ where: { id } });
  revalidatePath("/account/addresses");
}
