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
        Cet écran est prêt à être branché sur l&apos;API et complété au cours des prochains sprints.
      </div>
    </div>
  );
}
