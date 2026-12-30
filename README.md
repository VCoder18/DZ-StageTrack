<div align="center">

# DZ-StageTrack

**Internship and PFE portal for Algerian students and companies.**

Software Engineering Project, 2026

</div>

---

## Team

| Member | Role |
| --- | --- |
| Badreddine SAIDANI | UI/UX Designer & Frontend Developer |
| Ali BELLACHE | Backend Developer & Database Administrator |
| Abdelmalek ALLAOUA | SCRUM Master, Product Owner, QA Tester |

## Topic

A platform connecting Algerian students and companies around internships and
PFE (final year projects):

- student and company profiles, structured online CV;
- offer publishing, optionally restricted to a list of schools;
- one-click applications and application lifecycle tracking
  (received → under review → interview → accepted / rejected);
- match score between the student's skills and the skills required by the
  offer.

## Planned stack

| Layer | Choice |
| --- | --- |
| Backend | Python, FastAPI |
| Database | PostgreSQL (Neon or Supabase) |
| Frontend | React + Vite + TypeScript, Tailwind CSS |
| CI/CD | GitHub Actions, Vercel, Render |

## Getting started

To be completed during sprint 1 (installation, `.env`, migrations, seed).

```bash
cp .env.example .env
```

## Project tracking

Jira Free Scrum board (project `ST`, member access):
<https://stagetrack.atlassian.net/jira/software/c/projects/ST/boards/2>

Sprint 1 runs from 2026-12-14 to 2026-12-27: 14 items, 55 Story Points. After the
rest day on 2026-12-28, Sprint 2 (16 items, 54 Story Points) runs from 2026-12-29
to 2027-01-11. Jira Free uses the native **Epic > Story / Task > Sub-task**
hierarchy: 8 Epics, 17 Stories (`US-xx`), 7 technical foundation Tasks (`EN-xx`)
and 6 deliverable Tasks (`LIV-xx`). Each Story or Task is estimated in Story
Points, split into Sub-tasks by discipline (Design, Backend, Frontend, Tests,
Docs) and assigned to a member; its description contains Story, Why, Acceptance
Criteria and Tech hint.

Story Points: 55 in Sprint 1, 54 in Sprint 2. Team rules: one item = one branch
= one PR, merged only when CI is green and after review by another member; no
direct commits on `main`.

Jira priorities (English keywords): `Highest` for the critical path and blocking
foundation, `High` for core features and mandatory deliverables from the
specification, `Medium` for comfort, differentiators and demo (no `Low`). Each
Sub-task inherits its parent's priority, and each Epic inherits the priority of
its highest-priority item.

## Git & GitHub convention

The repository follows **GitHub Flow**: `main` is always deployable. Every
change starts from a short-lived branch created from an up-to-date `main`, goes
through a Pull Request, then is merged after CI is green and another member has
reviewed it.

### Branches

One branch = one item = one PR. The name follows this format:

```text
<type>/<slug>
```

| Element | Rule |
| --- | --- |
| `<type>` | `feat` (feature), `fix` (bug fix), `docs` (documentation), `refactor`, `test`, `ci`, `chore` (foundation / maintenance) |
| `<slug>` | short lowercase summary, words separated by `-`, no accents or spaces |

Examples: `feat/auth-login`, `chore/backend-init`, `fix/score-offer`,
`docs/sprint-report`.

- Create the branch from an up-to-date `main` and keep it short-lived.
- One branch per item; delete it after merging.

### Commits

**Conventional Commits** format: `<type>(<scope>): <subject>` (scope is
optional). Subject in the imperative mood, short, no trailing period; the body
explains the why.

Examples: `feat(auth): add email sign-in`, `chore(backend): initialize layered
architecture`.

### Pull Requests

- Title in Conventional Commits format: `feat(auth): email sign-in`.
- Description: what, why, how to test.
- Merge allowed only after another member's review and green CI; delete the
  branch after merge.
- No direct commits on `main`.

## Documentation

In `/docs`: UML modeling, architecture decisions, deployment guide and sprint
reports.
