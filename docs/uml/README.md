# Modélisation UML — DZ-StageTrack

Chaque diagramme est versionné en source PlantUML (`.puml`) avec son rendu PNG
(`.png`) dans ce dossier. Les sources sont la référence ; les images sont
générées à partir d'elles.

## Les 6 diagrammes demandés (LIV-01)

| # | Type | Sujet | Fichier |
| --- | --- | --- | --- |
| 1 | Cas d'utilisation | Acteurs étudiant, entreprise, opérateur d'import ; périmètre du MVP | `01-use-cases` |
| 2 | Classes | Entités persistées, attributs typés, associations, cardinalités, contraintes d'unicité | `02-classes` |
| 3 | Séquence | Profil étudiant + API GitHub (cache, timeout, repli) | `03-sequence-github-profile` |
| 4 | États-transitions | Cycle de vie d'une candidature | `06-application-states` |
| 5 | Activité | Filtrage par école + calcul du score | `08-activity-filtering-score` |
| 6 | Déploiement | Navigateur, Vercel, Render, Supabase/Neon (PostgreSQL), API GitHub | `10-deployment` |

## Diagrammes complémentaires

| Type | Sujet | Fichier |
| --- | --- | --- |
| Composants | Architecture frontend / services backend / stockage | `02b-component` |
| Séquence | Publication d'une offre + ciblage des écoles | `04-sequence-offer-publication` |
| Séquence | Candidature et changement de statut | `05-sequence-application` |
| États-transitions | Cycle de vie d'une offre | `07-offer-states` |
| Activité | Publication d'une offre + ciblage des écoles | `09-activity-publication-targeting` |
| Séquence | Upload / suppression d'un avatar ou logo | `11-sequence-avatar-logo-upload` |

Les diagrammes `04-sequence-offer-publication` (séquence) et
`09-activity-publication-targeting` (activité) sont deux vues UML complémentaires
du même flux : interactions API d'un côté, règles de décision de l'autre.

## Conventions du diagramme de classes

- `{PK}` et `{FK}` marquent les clés primaires et étrangères.
- `{unique}` marque une contrainte d'unicité sur une colonne.
- Les contraintes composites sont explicitées dans des notes :
  `School(name, city)`, `Specialty(school_id, name)`, `Application(offer_id, student_id)`.
- Les clés primaires composites des tables d'association (`OfferSkill`,
  `StudentSkill`, `OfferTargeting`) sont marquées `{PK, FK}` sur leurs colonnes.

## Régénérer les images

Avec PlantUML installé localement :

```bash
plantuml -tpng docs/uml/*.puml
```

Ou via le service Kroki, pour un diagramme donné :

```bash
curl -s -X POST -H "Content-Type: text/plain" \
  --data-binary @docs/uml/02-classes.puml \
  https://kroki.io/plantuml/png -o docs/uml/02-classes.png
```
