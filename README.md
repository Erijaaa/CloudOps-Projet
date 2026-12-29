# CloudOps Manager

Plateforme web de gestion et de supervision d'une infrastructure cloud : projets, serveurs, applications, métriques CPU/RAM, règles d'alerte et tableau de bord, avec des droits d'accès par rôle.

Projet intégré de 8 semaines — NestJS, Next.js, PostgreSQL, Prisma, Docker.

## Démarrage rapide

Il suffit de cloner le dépôt et de lancer Docker Compose (Docker Desktop doit être ouvert) :

```bash
git clone https://github.com/Erijaaa/CloudOps-Projet.git
cd CloudOps-Projet
docker compose up --build
```

Aucun fichier de configuration n'est nécessaire. Au premier lancement, la construction des images prend quelques minutes ; la base de données est ensuite créée et un compte administrateur est ajouté automatiquement.

| Service | Adresse |
|---|---|
| Application | http://localhost:3001 |
| API et documentation Swagger | http://localhost:3000/docs |

**Compte administrateur de démonstration** : `admin@cloudops.com` / `Admin1234!`

> Ces valeurs par défaut (mot de passe administrateur, clé JWT `changez-moi`, mot de passe de la base) sont prévues pour la démonstration. Avant toute exposition publique, définissez `JWT_SECRET` et `DB_PASSWORD` dans un fichier `.env` à la racine, et changez le mot de passe de l'administrateur.

### Commandes utiles

```bash
docker compose up -d --build   # démarrer en arrière-plan
docker compose logs -f backend # suivre les logs de l'API
docker compose down            # arrêter (les données sont conservées)
docker compose down -v         # arrêter et supprimer la base de données
```

## Fonctionnalités

- **Authentification** : inscription, connexion, jetons JWT.
- **Rôles** : chaque route est protégée selon le rôle de l'utilisateur.
- **Projets** et leurs membres, **serveurs** (fournisseur, région, ressources, statut) et **applications** déployées.
- **Supervision** : enregistrement des mesures CPU/RAM, disponibilité (uptime) et graphiques par serveur.
- **Alertes** : règles à seuil, incidents, résolution.
- **Dashboard** : indicateurs globaux de l'infrastructure.
- Interface : création, modification, recherche et pagination.

| Rôle | Droits |
|---|---|
| **Admin** | Tout : gestion des utilisateurs et des rôles, suppression |
| **DevOps** | Création et modification (projets, serveurs, applications, alertes) |
| **Viewer** | Lecture seule (rôle par défaut à l'inscription) |

## Architecture

```mermaid
flowchart LR
  Navigateur --> Next[Next.js :3001] --> Nest[API NestJS :3000] --> PG[(PostgreSQL)]
```

Le modèle de données (8 tables : utilisateurs, projets, membres, serveurs, applications, métriques, règles d'alerte, alertes) est détaillé dans [docs/architecture.md](docs/architecture.md).

## Progression

Suivi du planning de réalisation (8 semaines) :

- [x] **Analyse et architecture** : acteurs, schéma d'architecture, modèle de données
- [x] **Modèle de données** : schéma Prisma et migrations
- [x] **Sécurité** : JWT, guards, rôles, validation des données, documentation Swagger
- [x] **Interface Next.js** : authentification, consommation de l'API, recherche, pagination
- [x] **Projets, serveurs, applications** : API et interface
- [x] **Supervision** : métriques, uptime, graphiques, règles d'alerte, alertes, dashboard
- [x] **Docker et Docker Compose** : lancement en une commande
- [x] **Tests** : unitaires (authentification, supervision) et d'intégration (e2e)
- [ ] **Déploiement**
- [ ] **Documentation finale** et préparation de la soutenance

## Développement sans Docker

Prérequis : Node.js 24 et un PostgreSQL local (le fichier `docker-compose.dev.yml` en fournit un sur le port 5433).

Créer un fichier `.env` à la racine :

```env
DATABASE_URL="postgresql://cloudops:cloudops@localhost:5433/cloudops"
JWT_SECRET=une-longue-chaine-aleatoire
```

Puis, dans un premier terminal :

```bash
docker compose -f docker-compose.dev.yml up -d   # base de données
npm install
npx prisma generate
npx prisma db push
npx prisma db seed                               # crée le compte administrateur
npm run start:dev                                # API sur http://localhost:3000
```

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev -- -p 3001                           # interface sur http://localhost:3001
```

## Tests

```bash
npm test                                          # tests unitaires
npx vitest run --config ./vitest.config.e2e.ts    # tests d'intégration (base de données requise)
```