import type { StudentProfile } from "@/api/types";
import { Avatar } from "@/components/media/Avatar";
import { formatEducationPeriod, formatExperiencePeriod } from "@/components/cv/cvValidation";

/** Printable CV assembled from the student profile (identity, school, lists, skills). */
export function CVPreview({ profile }: { profile: StudentProfile }) {
  const educations = profile.educations ?? [];
  const experiences = profile.experiences ?? [];
  const skills = profile.skills ?? [];
  const contact = [profile.email, profile.city, profile.level].filter(Boolean).join("  ·  ");
  const schoolLine = [profile.school_name, profile.specialty_name].filter(Boolean).join("  ·  ");

  return (
    <article className="cv-preview mx-auto w-full max-w-[820px] rounded-2xl border border-slate-6 bg-white p-6 shadow-card sm:p-10">
      <header className="flex items-start gap-4 border-b-2 border-slate-12 pb-5">
        <Avatar role="student" name={profile.full_name} src={profile.avatar_url} size={56} />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight tracking-[-0.01em] text-slate-12 sm:text-[30px]">
            {profile.full_name || "Votre nom"}
          </h1>
          {profile.headline ? (
            <p className="mt-1 text-sm leading-relaxed text-slate-11">{profile.headline}</p>
          ) : null}
          {schoolLine ? (
            <p className="mt-1 text-sm font-medium leading-relaxed text-slate-12">{schoolLine}</p>
          ) : null}
          {contact ? <p className="mt-2 text-xs leading-5 text-slate-11">{contact}</p> : null}
        </div>
      </header>

      <div className="mt-5 flex flex-col gap-6">
        {profile.summary ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-11">
            {profile.summary}
          </p>
        ) : null}

        <section>
          <h2 className="text-[11px] font-semibold uppercase tracking-label text-slate-10">
            Compétences
          </h2>
          {skills.length > 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-slate-12">{skills.join("  ·  ")}</p>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-slate-10">
              Aucune compétence renseignée.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-[11px] font-semibold uppercase tracking-label text-slate-10">
            Formations
          </h2>
          {educations.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-3">
              {educations.map((education, index) => {
                const period = formatEducationPeriod(education);
                return (
                  <li
                    key={education.id ?? index}
                    className="break-inside-avoid text-sm leading-relaxed"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="font-semibold text-slate-12">{education.degree}</p>
                      {period ? (
                        <p className="text-xs font-medium text-slate-11">{period}</p>
                      ) : null}
                    </div>
                    <p className="text-slate-11">{education.school}</p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-slate-10">
              Aucune formation renseignée.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-[11px] font-semibold uppercase tracking-label text-slate-10">
            Expériences
          </h2>
          {experiences.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-4">
              {experiences.map((experience, index) => {
                const period = formatExperiencePeriod(experience);
                return (
                  <li
                    key={experience.id ?? index}
                    className="break-inside-avoid text-sm leading-relaxed"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="font-semibold text-slate-12">
                        {experience.title}
                        {experience.company ? (
                          <span className="font-normal text-slate-11"> — {experience.company}</span>
                        ) : null}
                      </p>
                      {period ? (
                        <p className="text-xs font-medium text-slate-11">{period}</p>
                      ) : null}
                    </div>
                    {experience.description ? (
                      <p className="mt-1 whitespace-pre-line text-slate-11">
                        {experience.description}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-slate-10">
              Aucune expérience renseignée.
            </p>
          )}
        </section>
      </div>

      <footer className="mt-8 border-t border-slate-6 pt-3">
        <p className="text-[11px] leading-4 text-slate-10">Généré depuis DZ-StageTrack</p>
      </footer>
    </article>
  );
}
