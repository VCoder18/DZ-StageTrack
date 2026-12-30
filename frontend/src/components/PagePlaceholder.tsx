import { PageHeader } from "./PageHeader";

export function PagePlaceholder({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <div className="rounded-xl border border-dashed border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground sm:p-8">
        This screen is ready to be wired to the API and completed in upcoming sprints.
      </div>
    </div>
  );
}
