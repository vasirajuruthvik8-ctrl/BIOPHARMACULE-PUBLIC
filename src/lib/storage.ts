import { put } from "@vercel/blob";

export const storageConfigured = !!process.env.BLOB_READ_WRITE_TOKEN;

/**
 * Uploads a file to Vercel Blob. Returns null if storage isn't configured
 * yet (Phase 6 dependency) or if the file is empty — callers should treat
 * a null return as "skip", not as an error, since product text fields
 * should still save even without an image attached.
 */
export async function uploadFile(file: File | null): Promise<{ url: string; filename: string } | null> {
  if (!file || file.size === 0) return null;

  if (!storageConfigured) {
    console.log(`[storage:not-configured] Would upload: ${file.name} (${file.size} bytes)`);
    return null;
  }

  const blob = await put(`products/${Date.now()}-${file.name}`, file, {
    access: "public",
  });

  return { url: blob.url, filename: file.name };
}
