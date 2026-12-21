<div align="center">

# DZ-StageTrack

**Portail de stages et de PFE pour les étudiants et les entreprises algériennes.**

Projet de Génie Logiciel — 2026

</div>

---

## Équipe

| Membre | Rôle |
| --- | --- |
| Badreddine SAIDANI | UI/UX Designer & Frontend Developer |
| Ali BELLACHE | Backend Developer & Database Administrator |
| Abdelmalek ALLAOUA | SCRUM Master, Product Owner, QA Tester |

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
| Base de données | PostgreSQL (Neon ou Supabase) |
| Frontend | React + Vite + TypeScript, Tailwind CSS |
| CI/CD | GitHub Actions, Vercel, Render |

## Démarrage

À compléter au fil du sprint 1 (installation, `.env`, migrations, seed).

```bash
cp .env.example .env
```

## Suivi de projet

Tableau Scrum public — 2 Sprints, Backlog produit pour le Sprint 2 puis 4 colonnes
(À faire · En cours · En revue · Terminé) :
<https://trello.com/b/Xe0oFdtk/dz-stagetrack-sprint-board>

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

## Documentation

Dans `/docs` : modélisation UML, décisions d'architecture, guide de
déploiement et rapports de sprint.
