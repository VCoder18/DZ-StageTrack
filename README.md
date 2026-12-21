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

Tableau Scrum public (2 sprints, backlog produit + 4 colonnes : À faire · En
cours · En revue · Terminé) : <https://trello.com/b/Xe0oFdtk/dz-stagetrack-sprint-board>

Chaque carte est une histoire utilisateur (ou un socle technique / livrable)
estimée en points Fibonacci, avec ses critères d'acceptation dans la
description, un label de sprint, un label d'épique et un responsable assigné.

## Documentation

Dans `/docs` : modélisation UML, décisions d'architecture, guide de
déploiement et rapports de sprint.
