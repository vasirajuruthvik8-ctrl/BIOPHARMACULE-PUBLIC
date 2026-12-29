import { Label, Input, Textarea, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { storageConfigured } from "@/lib/storage";
import { HAZARD_CODES, HAZARD_LABEL, parseHazardCodes } from "@/lib/hazards";
import { HazardIcon } from "@/components/content/hazard-icons";

// PDF for formal documents, plus CSV/Excel for tabular data (e.g. a batch
// analysis or spec sheet exported from a spreadsheet) -- both MIME types and
// extensions listed since browsers report CSV/Excel MIME types inconsistently.
const DOCUMENT_ACCEPT =
  "application/pdf,.pdf," +
  "text/csv,.csv," +
  "application/vnd.ms-excel,.xls," +
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,.xlsx";

type Category = { id: string; name: string };

type ProductDefaults = {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  productCode: string | null;
  casNumber: string | null;
  molecularFormula: string | null;
  molecularWeight: string | null;
  smiles: string | null;
  inchi: string | null;
  applications: string | null;
  specifications: string | null;
  hazardPictograms: string | null;
  storageConditions: string | null;
  keywords: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: string;
};

export function ProductForm({
  categories,
  defaults,
  currentImageUrl,
  currentThumbnailUrl,
  currentCoaUrl,
  currentSdsUrl,
  action,
  error,
  submitLabel,
}: {
  categories: Category[];
  defaults?: ProductDefaults;
  currentImageUrl?: string;
  currentThumbnailUrl?: string;
  currentCoaUrl?: string;
  currentSdsUrl?: string;
  action: (formData: FormData) => void;
  error?: string;
  submitLabel: string;
}) {
  const checkedHazards = new Set(parseHazardCodes(defaults?.hazardPictograms));

  return (
    <form action={action} encType="multipart/form-data" className="mt-6 flex flex-col gap-5">
      {error && (
        <p className="rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required defaultValue={defaults?.name} />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            required
            pattern="[a-z0-9-]+"
            defaultValue={defaults?.slug}
            className="font-mono"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="categoryId">Category</Label>
          <Select id="categoryId" name="categoryId" required defaultValue={defaults?.categoryId}>
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select id="status" name="status" required defaultValue={defaults?.status ?? "DRAFT"}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" required rows={4} defaultValue={defaults?.description} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="productCode">Product code</Label>
          <Input
            id="productCode"
            name="productCode"
            placeholder="e.g. BPC-1042"
            defaultValue={defaults?.productCode ?? ""}
            className="font-mono"
          />
        </div>
        <div>
          <Label htmlFor="keywords">Search keywords</Label>
          <Input
            id="keywords"
            name="keywords"
            placeholder="comma-separated, e.g. solvent, intermediate, boronic"
            defaultValue={defaults?.keywords ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="casNumber">CAS number</Label>
          <Input id="casNumber" name="casNumber" placeholder="50-00-0" defaultValue={defaults?.casNumber ?? ""} className="font-mono" />
        </div>
        <div>
          <Label htmlFor="molecularFormula">Molecular formula</Label>
          <Input
            id="molecularFormula"
            name="molecularFormula"
            defaultValue={defaults?.molecularFormula ?? ""}
            className="font-mono"
          />
        </div>
        <div>
          <Label htmlFor="molecularWeight">Molecular weight</Label>
          <Input
            id="molecularWeight"
            name="molecularWeight"
            defaultValue={defaults?.molecularWeight ?? ""}
            className="font-mono"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="smiles">
            SMILES <span className="text-ink-soft/60">(optional)</span>
          </Label>
          <Input id="smiles" name="smiles" defaultValue={defaults?.smiles ?? ""} className="font-mono" />
        </div>
        <div>
          <Label htmlFor="inchi">
            InChI <span className="text-ink-soft/60">(optional)</span>
          </Label>
          <Input id="inchi" name="inchi" defaultValue={defaults?.inchi ?? ""} className="font-mono" />
        </div>
      </div>

      <div>
        <Label htmlFor="applications">Applications</Label>
        <Textarea id="applications" name="applications" rows={3} defaultValue={defaults?.applications ?? ""} />
      </div>

      <div>
        <Label htmlFor="specifications">Specifications</Label>
        <Textarea id="specifications" name="specifications" rows={3} defaultValue={defaults?.specifications ?? ""} />
      </div>

      <div>
        <Label htmlFor="storageConditions">Storage conditions</Label>
        <Input
          id="storageConditions"
          name="storageConditions"
          placeholder="e.g. Store below 25°C, sealed, away from light"
          defaultValue={defaults?.storageConditions ?? ""}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-ink-soft">Hazard pictograms</p>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-3">
          {HAZARD_CODES.map((code) => (
            <label
              key={code}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-ink-soft has-[:checked]:border-error has-[:checked]:bg-error/5 has-[:checked]:text-ink"
            >
              <input
                type="checkbox"
                name="hazardPictograms"
                value={code}
                defaultChecked={checkedHazards.has(code)}
                className="sr-only"
              />
              <HazardIcon code={code} className="h-5 w-5 shrink-0 text-error" />
              {HAZARD_LABEL[code]}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="seoTitle">SEO title</Label>
          <Input id="seoTitle" name="seoTitle" defaultValue={defaults?.seoTitle ?? ""} />
        </div>
        <div>
          <Label htmlFor="seoDescription">SEO description</Label>
          <Input id="seoDescription" name="seoDescription" defaultValue={defaults?.seoDescription ?? ""} />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-bg p-4">
        <p className="text-sm font-medium text-ink">Media &amp; documents</p>
        <p className="mt-1 text-xs text-ink-faint">
          All optional — leave blank now and add or replace them later from Edit. Uploading a new file
          replaces the current one. COA/SDS accept PDF, CSV, or Excel.
        </p>
        {!storageConfigured && (
          <p className="mt-1 text-xs text-warning">
            File storage isn&rsquo;t configured yet (Vercel Blob) — uploads will be logged, not stored,
            until <code className="font-mono">BLOB_READ_WRITE_TOKEN</code> is set.
          </p>
        )}
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="image">Product image (detail page)</Label>
            {currentImageUrl && (
              <div className="mt-1.5 flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- small admin-only thumbnail, not the public product image */}
                <img
                  src={currentImageUrl}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded border border-border object-cover"
                />
                <span className="text-xs text-ink-faint">Current</span>
              </div>
            )}
            <input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              className="mt-1.5 w-full text-sm"
            />
          </div>
          <div>
            <Label htmlFor="thumbnail">
              Thumbnail (listing page) <span className="text-ink-soft/60">(optional)</span>
            </Label>
            {currentThumbnailUrl && (
              <div className="mt-1.5 flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- small admin-only thumbnail, not the public product image */}
                <img
                  src={currentThumbnailUrl}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded border border-border object-cover"
                />
                <span className="text-xs text-ink-faint">Current</span>
              </div>
            )}
            <input
              id="thumbnail"
              name="thumbnail"
              type="file"
              accept="image/*"
              className="mt-1.5 w-full text-sm"
            />
            <p className="mt-1 text-xs text-ink-faint">Falls back to the product image above if left blank.</p>
          </div>
          <div>
            <Label htmlFor="coaFile">Certificate of Analysis</Label>
            {currentCoaUrl && (
              <p className="mt-1.5 text-xs">
                <a href={currentCoaUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                  Current COA
                </a>
              </p>
            )}
            <input
              id="coaFile"
              name="coaFile"
              type="file"
              accept={DOCUMENT_ACCEPT}
              className="mt-1.5 w-full text-sm"
            />
          </div>
          <div>
            <Label htmlFor="sdsFile">Safety Data Sheet</Label>
            {currentSdsUrl && (
              <p className="mt-1.5 text-xs">
                <a href={currentSdsUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                  Current SDS
                </a>
              </p>
            )}
            <input
              id="sdsFile"
              name="sdsFile"
              type="file"
              accept={DOCUMENT_ACCEPT}
              className="mt-1.5 w-full text-sm"
            />
          </div>
        </div>
      </div>

      <SubmitButton pendingText="Saving…" className="w-fit">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
