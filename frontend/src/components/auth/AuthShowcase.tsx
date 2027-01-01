import { Building2, CircleCheck, Clock, Layers, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Brand } from "./Brand";
import { ScoreRing } from "./ScoreRing";
import { cn } from "@/lib/utils";

export type AuthVariant = "connexion" | "inscription";

const ROYAL_GRADIENT = "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)";

function GlassPill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full bg-white/[0.14] px-4 py-1.5 text-[13px] font-medium leading-[1.4] text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

function OfferMock() {
  return (
    <div className="w-[400px] shrink-0 rounded-2xl bg-white p-6 text-foreground shadow-floating">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-3 text-royal-11">
          <Building2 aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-[15px] font-semibold leading-[1.4] text-foreground">Yassir Tech</p>
          <p className="text-[13px] leading-[1.4] text-muted-foreground">Alger · Stage 6 mois</p>
        </div>
      </div>
      <p className="mt-4 text-[18px] font-semibold leading-[1.4] text-foreground">
        Stage Backend Python
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="royal">Python</Badge>
        <Badge tone="royal">FastAPI</Badge>
        <Badge tone="slate">Télétravail partiel</Badge>
      </div>
      <div className="my-4 h-px w-full bg-[#e0e1e6]" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ScoreRing value={82} />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium leading-4 text-muted-foreground">
              Correspondance
            </span>
            <span className="text-[13px] leading-[1.4] text-[#80838d]">offre / profil</span>
          </div>
        </div>
        <Badge tone="royal">Candidature envoyée</Badge>
      </div>
    </div>
  );
}

function MiniCard({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-4 text-foreground shadow-raised">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f7ed] text-[#29a383]">
        <CircleCheck aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold leading-[1.43] text-foreground">{title}</p>
        <p className="text-[13px] leading-[1.4] text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function FeaturesCard() {
  const rows = [
    { Icon: ShieldCheck, label: "Offres réservées aux écoles partenaires" },
    { Icon: Layers, label: "Score de correspondance automatique" },
    { Icon: Clock, label: "Suivi clair de chaque candidature" },
  ];
  return (
    <div className="mt-12 flex w-[432px] max-w-full flex-col gap-4 rounded-2xl bg-white/10 p-6">
      {rows.map(({ Icon, label }) => (
        <div key={label} className="flex items-center gap-3">
          <Icon
            aria-hidden="true"
            className="h-[18px] w-[18px] shrink-0 text-white"
            strokeWidth={1.8}
          />
          <span className="text-sm font-medium leading-[1.43] text-white">{label}</span>
        </div>
      ))}
    </div>
  );
}

function SuiviMock() {
  return (
    <div className="mt-12 w-[480px] max-w-full rounded-2xl bg-white p-6 text-foreground shadow-floating">
      <p className="text-base font-semibold leading-6 text-foreground">Suivi des candidatures</p>
      <div className="mt-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium leading-[1.43] text-foreground">
              Stage Backend Python
            </span>
            <span className="text-xs leading-[1.33] text-muted-foreground">
              Yassir Tech · Alger
            </span>
          </div>
          <Badge tone="royal">Candidature envoyée</Badge>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium leading-[1.43] text-foreground">
              Stage Data Analyst
            </span>
            <span className="text-xs leading-[1.33] text-muted-foreground">
              Naftal Digital · Oran
            </span>
          </div>
          <Badge tone="amber">Entretien</Badge>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium leading-[1.43] text-foreground">
              Développeur Frontend
            </span>
            <span className="text-xs leading-[1.33] text-muted-foreground">
              Atlas Télécom · Alger
            </span>
          </div>
          <Badge tone="jade">Offre</Badge>
        </div>
      </div>
    </div>
  );
}

/**
 * Desktop showcase panel (>= 1280 px): the Royal Blue gradient pane with the
 * brand, a short pitch and real interface mock cards built from the same tokens.
 */
export function AuthShowcase({ variant }: { variant: AuthVariant }) {
  return (
    <aside
      className="relative m-4 hidden min-w-0 flex-1 flex-col overflow-hidden rounded-3xl p-10 text-white xl:flex"
      style={{ backgroundImage: ROYAL_GRADIENT }}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute -top-[150px] left-[430px] h-[440px] w-[440px] rounded-full bg-white/[0.07]" />
      <span className="pointer-events-none absolute left-[-200px] top-[730px] h-[480px] w-[480px] rounded-full bg-white/[0.05]" />

      <div className="relative z-10 flex items-center justify-between gap-3">
        <Brand tone="onColor" />
        {variant === "connexion" ? (
          <span className="inline-flex items-center rounded-full bg-white/[0.14] px-4 py-1 text-xs font-medium leading-[1.4] text-white">
            12 nouvelles offres cette semaine
          </span>
        ) : null}
      </div>

      {variant === "connexion" ? (
        <>
          <div className="relative z-10 mt-12 flex flex-col items-start">
            <GlassPill>Plateforme stages &amp; PFE · Algérie</GlassPill>
            <h1 className="mt-4 max-w-[520px] text-[35px] font-bold leading-[1.14] tracking-[-0.01em] text-white">
              Le stage qui vous correspond, suivi de bout en bout.
            </h1>
            <p className="mt-4 max-w-[480px] text-base leading-6 text-royal-4">
              Offres réservées aux écoles partenaires, candidatures structurées, étapes claires.
            </p>
          </div>
          <div className="relative z-10 mt-16 flex items-end gap-4">
            <OfferMock />
            <div className="flex min-w-0 flex-1 flex-col items-end gap-4">
              <MiniCard title="Entretien confirmé" subtitle="Jeudi 14:00" />
              <MiniCard title="Candidature envoyée" subtitle="Yassir Tech · à l'instant" />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="relative z-10 mt-12 flex flex-col items-start">
            <GlassPill>Rejoindre StageTrack</GlassPill>
            <h1 className="mt-4 max-w-[440px] text-[35px] font-bold leading-[1.14] tracking-[-0.01em] text-white">
              Le bon stage, au bon moment.
            </h1>
          </div>
          <div className="relative z-10 flex flex-col items-start">
            <FeaturesCard />
            <SuiviMock />
            <span className="mt-4 inline-flex items-center self-end rounded-full bg-white/[0.14] px-4 py-1 text-xs font-medium leading-[1.4] text-white">
              Candidatures mises à jour en temps réel
            </span>
          </div>
        </>
      )}
    </aside>
  );
}

/** Compact Royal Blue hero card shown below 1280 px instead of the side panel. */
export function CompactHero({ variant }: { variant: AuthVariant }) {
  const copy =
    variant === "connexion"
      ? {
          title: "Le stage qui vous correspond.",
          line: "Suivez vos candidatures de bout en bout.",
        }
      : {
          title: "Le bon stage, au bon moment.",
          line: "Créez votre compte et suivez vos candidatures.",
        };

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl p-4"
      style={{ backgroundImage: ROYAL_GRADIENT }}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute -top-[66px] right-[-10px] h-[170px] w-[170px] rounded-full bg-white/[0.08]" />
      <p className="relative text-[20px] font-semibold leading-[1.25] text-white">{copy.title}</p>
      <p className="relative mt-1 text-[13px] leading-[1.4] text-royal-4">{copy.line}</p>
    </div>
  );
}
