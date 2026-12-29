import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Label, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { getPage, getEditablePage, PAIR_SLOT_COUNT } from "@/lib/pages";
import { updatePageContent } from "./actions";

export const metadata: Metadata = { title: "Edit page" };

export default async function AdminPageEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [{ slug: slugParts }, { saved, error }] = await Promise.all([params, searchParams]);
  const slug = slugParts.join("/");

  const editable = getEditablePage(slug);
  if (!editable) notFound();

  const page = await getPage(slug);
  if (!page) notFound();

  const { fields } = editable;
  const pairs = fields.pairsKey ? (page.content[fields.pairsKey] ?? []) : [];
  const pairSlots = Math.min(PAIR_SLOT_COUNT, Math.max(pairs.length + 3, 4));

  const action = updatePageContent.bind(null, slug);

  return (
    <Container className="max-w-2xl py-10">
      <h1 className="font-serif text-2xl font-semibold text-ink">{editable.label}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Changes go live on <span className="font-mono">/{slug}</span> as soon as you save.
      </p>

      {saved && (
        <p className="mt-4 rounded-md border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          Saved.
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">{error}</p>
      )}

      <form action={action} className="mt-6 flex flex-col gap-5">
        <div>
          <Label htmlFor="title">Page title</Label>
          <Input id="title" name="title" required defaultValue={page.title} />
        </div>

        {fields.paragraphs && (
          <div>
            <Label htmlFor="paragraphs">Paragraphs (one per line)</Label>
            <Textarea
              id="paragraphs"
              name="paragraphs"
              rows={8}
              defaultValue={(page.content.paragraphs ?? []).join("\n")}
            />
          </div>
        )}

        {fields.subheading && (
          <div>
            <Label htmlFor="subheading">
              List heading <span className="text-ink-soft/60">(optional)</span>
            </Label>
            <Input id="subheading" name="subheading" defaultValue={page.content.subheading ?? ""} />
          </div>
        )}

        {fields.list && (
          <div>
            <Label htmlFor="list">List items (one per line)</Label>
            <Textarea id="list" name="list" rows={5} defaultValue={(page.content.list ?? []).join("\n")} />
          </div>
        )}

        {fields.pairsKey && (
          <div>
            <p className="text-sm font-medium text-ink-soft">
              {fields.pairsLabel} points — leave the title blank on any row to remove that point
            </p>
            <div className="mt-3 flex flex-col gap-4">
              {Array.from({ length: pairSlots }).map((_, index) => {
                const existing = pairs[index];
                return (
                  <fieldset key={index} className="rounded-lg border border-border bg-bg p-3">
                    <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-primary">
                      {fields.pairsLabel} {index + 1}
                    </legend>
                    <div className="flex flex-col gap-2">
                      <Input
                        name={`pair-title-${index}`}
                        placeholder="Title"
                        defaultValue={existing?.title ?? ""}
                      />
                      <Textarea
                        name={`pair-body-${index}`}
                        placeholder="Body"
                        rows={2}
                        defaultValue={existing?.body ?? ""}
                      />
                    </div>
                  </fieldset>
                );
              })}
            </div>
          </div>
        )}

        <SubmitButton pendingText="Saving…" className="w-fit">
          Save page
        </SubmitButton>
      </form>
    </Container>
  );
}
