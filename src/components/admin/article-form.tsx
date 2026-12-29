import { Label, Input, Textarea, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

type ArticleDefaults = {
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  status: string;
};

export function ArticleForm({
  action,
  defaults,
  submitLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaults?: ArticleDefaults;
  submitLabel: string;
}) {
  return (
    <form action={action} className="mt-6 flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" name="title" required maxLength={200} defaultValue={defaults?.title} />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" required pattern="[a-z0-9-]+" defaultValue={defaults?.slug} />
        </div>
      </div>

      <div>
        <Label htmlFor="excerpt">
          Excerpt <span className="text-ink-soft/60">(shown on the Resources list page)</span>
        </Label>
        <Textarea id="excerpt" name="excerpt" rows={2} maxLength={300} defaultValue={defaults?.excerpt ?? ""} />
      </div>

      <div>
        <Label htmlFor="body">Body</Label>
        <Textarea id="body" name="body" required rows={16} defaultValue={defaults?.body} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="seoTitle">
            SEO title <span className="text-ink-soft/60">(optional)</span>
          </Label>
          <Input id="seoTitle" name="seoTitle" maxLength={160} defaultValue={defaults?.seoTitle ?? ""} />
        </div>
        <div>
          <Label htmlFor="seoDescription">
            SEO description <span className="text-ink-soft/60">(optional)</span>
          </Label>
          <Input id="seoDescription" name="seoDescription" maxLength={300} defaultValue={defaults?.seoDescription ?? ""} />
        </div>
      </div>

      <div>
        <Label htmlFor="status">Status</Label>
        <Select id="status" name="status" defaultValue={defaults?.status ?? "DRAFT"} className="w-auto">
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      </div>

      <SubmitButton pendingText="Saving…" className="w-fit">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
