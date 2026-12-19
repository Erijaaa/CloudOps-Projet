# CloudOps Manager — Frontend (Next.js)

Interface web du projet CloudOps Manager (Next.js 16, App Router, TypeScript, Tailwind CSS).

## Lancer en développement

```bash
cd frontend
npm install
cp .env.example .env.local   # URL de l'API backend
npm run dev                  # http://localhost:3000
```

Le backend NestJS doit tourner en parallèle (`PORT=3001` dans son `.env`).

## Pages

| Route | Contenu |
|---|---|
| `/login`, `/register` | Connexion et création de compte |
| `/dashboard` | Indicateurs globaux, utilisation CPU/RAM, alertes ouvertes |
| `/servers`, `/servers/[id]` | Liste, création ; détail avec graphique CPU/RAM, uptime, mesures |
| `/applications` | Liste, création, changement de statut |
| `/projects`, `/projects/[id]` | Liste, création ; membres du projet |
| `/alerts` | Incidents (acquitter / résoudre) et règles d'alerte |
| `/users` | Gestion des rôles (Admin uniquement) |

## Fonctionnement

- Le token JWT est stocké dans le `localStorage` et envoyé dans l'en-tête `Authorization: Bearer`.
- Les pages sous `src/app/(app)/` sont protégées : sans connexion, redirection vers `/login`.
- Les boutons s'adaptent au rôle (Admin / DevOps / Viewer) ; le backend reste l'autorité (403 sinon).

## Structure

- `src/lib/api.ts` : client HTTP
- `src/lib/auth.tsx` : contexte d'authentification
- `src/lib/hooks.ts` : chargement des données (`useFetch`, `useList`)
- `src/components/` : composants d'interface réutilisables
