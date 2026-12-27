# CloudOps Manager

Gestion de projets, serveurs et applications cloud avec supervision et alertes.
NestJS, Next.js, PostgreSQL, Prisma, Docker.

## Lancement avec Docker
Créer `.env` :

    JWT_SECRET=une-longue-chaine-aleatoire
    DB_PASSWORD=un-mot-de-passe
    API_URL=http://localhost:3000

Puis `docker compose up -d --build`

- Application : http://localhost:3001
- Swagger : http://localhost:3000/docs

Le compte administrateur (`admin@cloudops.com`) est créé par `prisma/seed.ts` : changez son mot de passe avant le premier lancement.

## Développement
Le `.env` contient aussi `DATABASE_URL="postgresql://cloudops:cloudops@localhost:5433/cloudops"`.

    docker compose -f docker-compose.dev.yml up -d
    npm install
    npx prisma generate
    npx prisma db push
    npx prisma db seed
    npm run start:dev

Dans un second terminal :

    cd frontend
    npm install
    npm run dev -- -p 3001

## Tests

    npm test
    npx vitest run --config ./vitest.config.e2e.ts

## Rôles
Admin : tout. DevOps : création et modification. Viewer : lecture (rôle par défaut).

## Documentation
- [Architecture et modèle de données](docs/architecture.md)
- [Diagrammes UML](docs/uml.md)
