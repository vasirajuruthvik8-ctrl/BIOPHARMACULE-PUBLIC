"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validations/product";
import { uploadFile } from "@/lib/storage";

function parseForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    productCode: formData.get("productCode"),
    casNumber: formData.get("casNumber"),
    molecularFormula: formData.get("molecularFormula"),
    molecularWeight: formData.get("molecularWeight"),
    smiles: formData.get("smiles"),
    inchi: formData.get("inchi"),
    applications: formData.get("applications"),
    specifications: formData.get("specifications"),
    hazardPictograms: formData.getAll("hazardPictograms"),
    storageConditions: formData.get("storageConditions"),
    keywords: formData.get("keywords"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    status: formData.get("status"),
  });
}

function cleanOptional(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function parseMolecularWeightValue(value: string | undefined) {
  const match = value?.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : null;
}

const COA_LABEL = "Certificate of Analysis";
const SDS_LABEL = "Safety Data Sheet";

function fileExtension(filename: string): string {
  const match = filename.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : "file";
}

// Each upload replaces whatever was there before (one product image, one COA,
// one SDS) rather than accumulating duplicates -- a re-upload on Edit is
// meant to swap the file, not add a second copy alongside the old one.
async function attachUploads(productId: string, formData: FormData) {
  const image = formData.get("image") as File | null;
  const thumbnail = formData.get("thumbnail") as File | null;
  const coa = formData.get("coaFile") as File | null;
  const sds = formData.get("sdsFile") as File | null;

  const uploadedImage = await uploadFile(image);
  if (uploadedImage) {
    await prisma.media.deleteMany({ where: { productId, type: "IMAGE" } });
    await prisma.media.create({
      data: { url: uploadedImage.url, filename: uploadedImage.filename, type: "IMAGE", productId },
    });
  }

  const uploadedThumbnail = await uploadFile(thumbnail);
  if (uploadedThumbnail) {
    await prisma.media.deleteMany({ where: { productId, type: "THUMBNAIL" } });
    await prisma.media.create({
      data: { url: uploadedThumbnail.url, filename: uploadedThumbnail.filename, type: "THUMBNAIL", productId },
    });
  }

  const uploadedCoa = await uploadFile(coa);
  if (uploadedCoa) {
    await prisma.download.deleteMany({ where: { productId, label: COA_LABEL } });
    await prisma.download.create({
      data: { label: COA_LABEL, url: uploadedCoa.url, fileType: fileExtension(uploadedCoa.filename), productId },
    });
  }

  const uploadedSds = await uploadFile(sds);
  if (uploadedSds) {
    await prisma.download.deleteMany({ where: { productId, label: SDS_LABEL } });
    await prisma.download.create({
      data: { label: SDS_LABEL, url: uploadedSds.url, fileType: fileExtension(uploadedSds.filename), productId },
    });
  }
}

export async function createProduct(formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    redirect(`/admin/products/new?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const {
    productCode,
    casNumber,
    molecularFormula,
    molecularWeight,
    smiles,
    inchi,
    applications,
    specifications,
    hazardPictograms,
    storageConditions,
    keywords,
    seoTitle,
    seoDescription,
    ...rest
  } = parsed.data;

  const product = await prisma.product.create({
    data: {
      ...rest,
      productCode: cleanOptional(productCode),
      casNumber: cleanOptional(casNumber),
      molecularFormula: cleanOptional(molecularFormula),
      molecularWeight: cleanOptional(molecularWeight),
      molecularWeightValue: parseMolecularWeightValue(molecularWeight),
      smiles: cleanOptional(smiles),
      inchi: cleanOptional(inchi),
      applications: cleanOptional(applications),
      specifications: cleanOptional(specifications),
      hazardPictograms: hazardPictograms && hazardPictograms.length > 0 ? hazardPictograms.join(",") : null,
      storageConditions: cleanOptional(storageConditions),
      keywords: cleanOptional(keywords),
      seoTitle: cleanOptional(seoTitle),
      seoDescription: cleanOptional(seoDescription),
    },
  });

  await attachUploads(product.id, formData);

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    redirect(`/admin/products/${id}/edit?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }

  const {
    productCode,
    casNumber,
    molecularFormula,
    molecularWeight,
    smiles,
    inchi,
    applications,
    specifications,
    hazardPictograms,
    storageConditions,
    keywords,
    seoTitle,
    seoDescription,
    ...rest
  } = parsed.data;

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...rest,
      productCode: cleanOptional(productCode),
      casNumber: cleanOptional(casNumber),
      molecularFormula: cleanOptional(molecularFormula),
      molecularWeight: cleanOptional(molecularWeight),
      molecularWeightValue: parseMolecularWeightValue(molecularWeight),
      smiles: cleanOptional(smiles),
      inchi: cleanOptional(inchi),
      applications: cleanOptional(applications),
      specifications: cleanOptional(specifications),
      hazardPictograms: hazardPictograms && hazardPictograms.length > 0 ? hazardPictograms.join(",") : null,
      storageConditions: cleanOptional(storageConditions),
      keywords: cleanOptional(keywords),
      seoTitle: cleanOptional(seoTitle),
      seoDescription: cleanOptional(seoDescription),
    },
  });

  await attachUploads(product.id, formData);

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);
  redirect("/admin/products");
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
}
