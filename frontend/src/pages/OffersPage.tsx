import { useMemo, useState } from "react";
import { BriefcaseBusiness, CircleAlert, Search } from "lucide-react";
import { Link } from "react-router-dom";

import { api } from "@/api";
import type { School } from "@/api/types";
import { PageHeader } from "@/components/PageHeader";
import { OfferCard, OfferCardSkeleton } from "@/components/offers/OfferCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextField } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { StatePanel } from "@/components/ui/state-panel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { filterOffers, hasActiveOfferFilters, offerCities } from "@/lib/offers";

const HEADER_DESCRIPTION =
  "Durée, compétences demandées et votre correspondance calculée sur votre CV.";

function resultsLine(shown: number, total: number, filtered: boolean): string {
  if (filtered) {
    const offers = `${shown} ${shown > 1 ? "offres" : "offre"}`;
    const verb = shown > 1 ? "correspondent" : "correspond";
    return `${offers} sur ${total} ${verb} à vos filtres`;
  }
  return `${total} ${total > 1 ? "offres disponibles" : "offre disponible"}`;
}

export default function OffersPage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [offers, schools] = await Promise.all([
      api.offers(),
      api.schools().catch((): School[] => []),
    ]);
    return { offers, schools };
  }, []);

  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [schoolId, setSchoolId] = useState<number | null>(null);

  const offers = useMemo(() => data?.offers ?? [], [data]);
  const schools = data?.schools ?? [];
  const filtered = hasActiveOfferFilters({ query, city, schoolId });
  const cities = useMemo(() => offerCities(offers), [offers]);
  const visibleOffers = useMemo(
    () => filterOffers(offers, { query, city, schoolId }),
    [offers, query, city, schoolId],
  );

  function clearFilters() {
    setQuery("");
    setCity("");
    setSchoolId(null);
  }

  const header = (
    <PageHeader
      eyebrow="Catalogue · Étudiant"
      title="Offres de stage"
      description={HEADER_DESCRIPTION}
      actions={
        <Button asChild variant="secondary" className="w-full sm:w-auto">
          <Link to="/profile">Compléter mon CV</Link>
        </Button>
      }
    />
  );

  if (loading && !data) {
    return (
      <div>
        {header}
        <FilterBar
          query=""
          city=""
          schoolId={null}
          cities={[]}
          schools={[]}
          showClear={false}
          onQueryChange={setQuery}
          onCityChange={setCity}
          onSchoolChange={setSchoolId}
          onClear={clearFilters}
        />
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-6 bg-card p-6 text-[15px] font-medium text-slate-11">
          <Spinner size={24} />
          Chargement des offres…
        </div>
        <div className="flex flex-col gap-4">
          <OfferCardSkeleton />
          <OfferCardSkeleton />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div>
        {header}
        <StatePanel
          icon={CircleAlert}
          tone="danger"
          title="Impossible de charger les offres"
          action={
            <Button type="button" onClick={reload}>
              Réessayer
            </Button>
          }
        >
          Vérifiez votre connexion Internet puis réessayez.
        </StatePanel>
      </div>
    );
  }

  const total = offers.length;
  const shown = visibleOffers.length;

  return (
    <div>
      {header}

      <FilterBar
        query={query}
        city={city}
        schoolId={schoolId}
        cities={cities}
        schools={schools}
        showClear={filtered}
        onQueryChange={setQuery}
        onCityChange={setCity}
        onSchoolChange={setSchoolId}
        onClear={clearFilters}
      />

      {total === 0 ? (
        <StatePanel
          icon={BriefcaseBusiness}
          tone="royal"
          title="Aucune offre publiée"
          action={
            <Button type="button" variant="secondary" onClick={reload}>
              Actualiser
            </Button>
          }
        >
          Les entreprises publient de nouvelles offres régulièrement. Revenez un peu plus tard.
        </StatePanel>
      ) : (
        <>
          <p className="mb-4 text-[13px] font-medium leading-[1.45] text-slate-11">
            {resultsLine(shown, total, filtered)}
          </p>
          {shown === 0 ? (
            <StatePanel
              icon={Search}
              tone="royal"
              title="Aucune offre ne correspond"
              action={
                <Button type="button" variant="secondary" onClick={clearFilters}>
                  Effacer les filtres
                </Button>
              }
            >
              Élargissez la recherche : videz la ville, l'école ou le titre.
            </StatePanel>
          ) : (
            <ul className="flex flex-col gap-4">
              {visibleOffers.map((offer) => (
                <li key={offer.id}>
                  <OfferCard offer={offer} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function FilterBar({
  query,
  city,
  schoolId,
  cities,
  schools,
  showClear,
  onQueryChange,
  onCityChange,
  onSchoolChange,
  onClear,
}: {
  query: string;
  city: string;
  schoolId: number | null;
  cities: string[];
  schools: School[];
  showClear: boolean;
  onQueryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSchoolChange: (value: number | null) => void;
  onClear: () => void;
}) {
  return (
    <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:gap-4 sm:p-4">
      <div className="min-w-0 flex-1">
        <TextField
          id="offer-filter-search"
          label="Recherche"
          placeholder="Titre du stage : React, data, DevOps…"
          maxLength={80}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>
      <div className="w-full sm:w-52 lg:w-56">
        <SelectField
          id="offer-filter-city"
          label="Ville"
          value={city}
          onChange={(event) => onCityChange(event.target.value)}
        >
          <option value="">Toutes les villes</option>
          {cities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="w-full sm:w-56 lg:w-60">
        <SelectField
          id="offer-filter-school"
          label="École"
          value={schoolId === null ? "" : String(schoolId)}
          onChange={(event) =>
            onSchoolChange(event.target.value ? Number(event.target.value) : null)
          }
        >
          <option value="">Toutes les écoles</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {school.name}
            </option>
          ))}
        </SelectField>
      </div>
      {showClear ? (
        <Button type="button" variant="ghost" onClick={onClear} className="h-12 shrink-0">
          Effacer
        </Button>
      ) : null}
    </Card>
  );
}
