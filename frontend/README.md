# Frontend DZ-StageTrack

Application React + Vite + TypeScript + Tailwind CSS, avec React Router.

## Démarrage

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Le serveur de développement écoute sur `http://127.0.0.1:5173` et proxy les appels `/api`
vers `http://127.0.0.1:8000`.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier sur `src/` |
| `npm run format:check` | Vérifie le formatage Prettier |

## Structure

```text
src/
├── api/          client HTTP central (à venir)
├── components/   layout, marque et composants partagés
├── lib/          utilitaires
└── pages/        écrans des espaces étudiant, entreprise et authentification
```
