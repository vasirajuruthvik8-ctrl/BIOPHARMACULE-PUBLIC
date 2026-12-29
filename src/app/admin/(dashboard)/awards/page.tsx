import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Label, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { storageConfigured } from "@/lib/storage";
import { getSetting, type CompanyAwards, type Award } from "@/lib/settings";
import { updateAwards } from "./actions";

export const metadata: Metadata = { title: "Awards & Certifications" };

function AwardFields({ index, award, legend }: { index: number; award?: Award; legend: string }) {
  return (
    <fieldset className="rounded-lg border border-border bg-bg p-4">
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-primary">{legend}</legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        <div>
          <Label>Name</Label>
          <Input name={`award${index}-name`} defaultValue={award?.name} />
        </div>
        <div>
          <Label>Issuing body</Label>
          <Input name={`award${index}-issuingBody`} defaultValue={award?.issuingBody} />
        </div>
        <div>
          <Label>Year</Label>
          <Input name={`award${index}-year`} defaultValue={award?.year} className="font-mono" />
        </div>
      </div>
      <div className="mt-3">
        <Label>Certificate (PDF, PNG, or JPEG)</Label>
        {award?.fileUrl && (
          <p className="mt-1 text-xs">
            <a href={award.fileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
              Current file
            </a>
          </p>
        )}
        <input
          name={`award${index}-file`}
          type="file"
          accept="application/pdf,image/png,image/jpeg"
          className="mt-1.5 w-full text-sm"
        />
      </div>
    </fieldset>
  );
}

export default async function AdminAwardsPage() {
  const awards = await getSetting<CompanyAwards>("company.awards");
  const existingAwards = (awards?.awards ?? []).filter((a) => a.name);

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">Awards &amp; certifications</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Shown on the About/Profile page. Edit any award below, or clear its name and save to remove it.
      </p>
      {!storageConfigured && (
        <p className="mt-1 text-xs text-warning">
          File storage isn&rsquo;t configured yet (Vercel Blob) — certificate uploads will be logged, not
          stored, until <code className="font-mono">BLOB_READ_WRITE_TOKEN</code> is set.
        </p>
      )}

      <form action={updateAwards} encType="multipart/form-data" className="mt-6 flex flex-col gap-4">
        {existingAwards.map((award, i) => (
          <AwardFields key={i} index={i} award={award} legend={award.name} />
        ))}
        <AwardFields index={existingAwards.length} legend="Add an award" />
        <SubmitButton pendingText="Saving…" className="w-fit">
          Save awards
        </SubmitButton>
      </form>
    </Container>
  );
}
