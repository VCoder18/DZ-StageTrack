# Modélisation UML — DZ-StageTrack

Ce dossier contient les 6 diagrammes demandés pour le jalon LIV-01, un seul
diagramme par sujet. Chaque diagramme est versionné en source PlantUML (`.puml`)
avec son rendu PNG (`.png`) ; les sources sont la référence et les images sont
générées à partir d'elles.

| # | Type | Sujet | Fichier |
| --- | --- | --- | --- |
| 1 | Cas d'utilisation | Acteurs étudiant, entreprise, opérateur d'import ; périmètre du MVP | `01-use-cases` |
| 2 | Classes | Entités persistées, attributs typés, associations, cardinalités, contraintes d'unicité | `02-classes` |
| 3 | Séquence | Profil étudiant + API GitHub (cache, timeout, repli) | `03-sequence-github-profile` |
| 4 | États-transitions | Cycle de vie d'une candidature | `04-application-states` |
| 5 | Activité | Filtrage par école + calcul du score | `05-activity-filtering-score` |
| 6 | Déploiement | Navigateur, Vercel, Render, Supabase/Neon (PostgreSQL), API GitHub | `06-deployment` |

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
