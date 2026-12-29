"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentCustomer } from "@/lib/customer-auth";

// Shared by the save toggle on a product page and the unsave button on the
// saved-products list -- both just flip the same row's existence.
export async function toggleSavedProduct(productId: string, returnTo: string) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const existing = await prisma.savedProduct.findUnique({
    where: { customerId_productId: { customerId: customer.id, productId } },
  });

  if (existing) {
    await prisma.savedProduct.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedProduct.create({ data: { customerId: customer.id, productId } });
  }

  revalidatePath(returnTo);
  revalidatePath("/account/saved");
}
