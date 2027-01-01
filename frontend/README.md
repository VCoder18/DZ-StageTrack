# DZ-StageTrack Frontend

React + Vite + TypeScript + Tailwind CSS application with React Router.

## Getting started

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The dev server listens on `http://127.0.0.1:5173` and proxies `/api` calls
to `http://127.0.0.1:8000`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | TypeScript check then production build |
| `npm run preview` | Preview the build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier on `src/` |
| `npm run format:check` | Check Prettier formatting |

## Structure

```text
src/
├── api/          central HTTP client (coming soon)
├── components/   layouts, brand and shared components
├── lib/          utilities
└── pages/        student, company and auth screens
```
