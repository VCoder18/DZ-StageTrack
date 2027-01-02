<div align="center">

# DZ-StageTrack

[![CI](https://github.com/VCoder18/DZ-StageTrack/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/VCoder18/DZ-StageTrack/actions/workflows/ci.yml)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 3](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**Portail de stages et de PFE pour les étudiants et les entreprises algériennes.**

Projet de Génie Logiciel — 2026

</div>

---

## Équipe

| Membre | Rôle |
| --- | --- |
| Badreddine SAIDANI | UI/UX Designer & Frontend Developer |
| Ali BELLACHE | Backend Developer & Database Administrator |
| Abdel Malek ALLAOUA | SCRUM Master, Product Owner, QA Tester |

## Sujet

Une plateforme qui met en relation les étudiants et les entreprises algériennes
autour des stages et des PFE :

- profils étudiants et entreprises, CV structuré en ligne ;
- publication d'offres, avec restriction possible à une liste d'écoles ;
- candidature en un clic et suivi du cycle de vie de la candidature
  (reçue → en étude → entretien → acceptée / refusée) ;
- score de correspondance entre les compétences de l'étudiant et celles
  exigées par l'offre.

## Pile prévue

| Couche | Choix |
| --- | --- |
| Backend | Python, FastAPI |
| Base de données | PostgreSQL (Supabase) |
| Stockage des images | Supabase Storage (bucket `media`, avatars et logos 512 x 512 WebP) |
| Frontend | React + Vite + TypeScript, Tailwind CSS |
| CI/CD | GitHub Actions, Vercel, Render |

## Démarrage

À compléter au fil du sprint 1 (installation, `.env`, migrations, seed).

```bash
cp .env.example .env
```

## Suivi de projet

Ce board public est le miroir conforme du suivi de travail sur Jira Free
(projet `ST`, accès membres) :
<https://stagetrack.atlassian.net/jira/software/c/projects/ST/boards/2>

Jira Free utilise
la hiérarchie native **Epic > Story / Task > Sub-task** : 8 Epics, 17 Stories
(`US-xx`), 7 Tasks socle technique (`EN-xx`) et 6 Tasks livrables (`LIV-xx`). Chaque
Story ou Task est estimée en Story Points (Fibonacci 1, 2, 3, 5, 8), découpée en
Sub-tasks par discipline (Design, Backend, Frontend, Tests, Docs) et assignée à un
membre ; sa description contient Story, Why, Acceptance Criteria et Tech hint.

Story Points : 55 au Sprint 1, 54 au Sprint 2. Règles d'équipe : un item = une branche
= une PR, mergée seulement si la CI est verte et après relecture d'un autre membre ;
pas de commit direct sur `main`.

Priorités Jira (mots-clés anglais) : `Highest` pour le chemin critique et le socle
bloquant, `High` pour les fonctionnalités cœur et les livrables obligatoires du cahier
des charges, `Medium` pour le confort, le différenciant et la démo (aucun `Low`) ;
chaque Sub-task reprend la priorité de son parent et chaque Epic celle de son item le
plus prioritaire.

## Convention Git & GitHub

Le dépôt suit **GitHub Flow** : `main` est toujours déployable. Tout changement
part d'une branche courte créée depuis `main` à jour, passe par une Pull Request,
puis est fusionné après CI verte et relecture d'un autre membre.

### Branches

Une branche = un item = une PR. Le nom suit le format :

```text
<type>/<slug>
```

| Élément | Règle |
| --- | --- |
| `<type>` | `feat` (fonctionnalité), `fix` (correction), `docs` (documentation), `refactor`, `test`, `ci`, `chore` (socle technique / maintenance) |
| `<slug>` | résumé court en minuscules, mots séparés par `-`, sans accents ni espaces |

Exemples : `feat/auth-login`, `chore/backend-init`,
`fix/score-offre`, `docs/rapport-sprint`.

- Créer la branche depuis `main` à jour et la garder courte.
- Une seule branche par item ; la supprimer après la fusion.

### Commits

Format **Conventional Commits** : `<type>(<scope>): <sujet>` (le scope est
facultatif). Sujet à l'impératif, court, sans point final ; le corps explique
le pourquoi.

Exemples : `feat(auth): ajout de la connexion par e-mail`,
`chore(backend): initialisation de l'architecture en couches`.

### Pull Requests

- Titre au format Conventional Commits : `feat(auth): connexion par e-mail`.
- Description : quoi, pourquoi, comment tester.
- Fusion autorisée seulement avec une relecture d'un autre membre et la CI
  verte ; supprimer la branche après le merge.
- Aucun commit direct sur `main`.

## Documentation

Dans `/docs` :

- [Modélisation UML](docs/uml/README.md) — sources PlantUML et rendus PNG dans `docs/uml/` ;
- [Format du référentiel écoles/spécialités](docs/DATA.md) — CSV d'import `data/referentiel_ecoles.csv` ;
- décisions d'architecture, guide de déploiement et rapports de sprint (à venir).
