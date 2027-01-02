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
      <div className="rounded-2xl border border-dashed border-slate-6 bg-card p-6 text-sm leading-relaxed text-slate-11 sm:p-8">
        Cet écran sera relié à l'API dans un prochain sprint.
      </div>
    </div>
  );
}
