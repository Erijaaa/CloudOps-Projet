# Lancer CloudOps Manager avec Docker

Une seule commande démarre toute la plateforme : PostgreSQL, Mailpit (mails de test), le backend NestJS et le frontend Next.js.

## Prérequis

- Docker Desktop lancé (icône « running »)
- Un fichier `.env` à la racine (copiez `.env.example`) avec au minimum `JWT_SECRET`, et les identifiants de base `DB_USER`, `DB_PASSWORD`, `DB_NAME`

## Démarrer

```bash
docker compose up --build
```

La première fois, la construction des images prend quelques minutes. Ensuite :

| Service | Adresse |
|---|---|
| Application (frontend) | http://localhost:3000 |
| API + Swagger | http://localhost:3001/api/docs |
| Mails de test (Mailpit) | http://localhost:8025 |

Le premier compte créé devient `ADMIN`.

## Commandes utiles

```bash
docker compose up -d --build      # démarrer en arrière-plan
docker compose ps                 # état des services (healthy / unhealthy)
docker compose logs -f backend    # suivre les logs du backend
docker compose down               # arrêter (les données sont conservées)
docker compose down -v            # arrêter ET supprimer la base de données
```

## Bon à savoir

- **Ports** : arrêtez le mode développement (`npm run start:dev`, `npm run dev`) et les conteneurs lancés à la main (`docker stop cloudops-db mailpit`), sinon les ports 3000, 3001 et 8025 sont déjà pris.
- **Base de données** : le conteneur `db` n'expose aucun port à l'extérieur, seul le backend y accède. Les données sont dans le volume `pgdata`.
- **Variables** : dans Docker, `DB_HOST` vaut `db` et `MAIL_HOST` vaut `mailpit` (noms des services). Ces valeurs sont fixées dans `docker-compose.yml`, peu importe le contenu de votre `.env`.
- **Adresse de l'API côté navigateur** : elle est intégrée au frontend au moment de la construction (`NEXT_PUBLIC_API_URL`). Si vous hébergez l'application sur un serveur, définissez `PUBLIC_API_URL=http://adresse-du-serveur:3001` dans `.env`, puis relancez `docker compose up --build`.
- **Tables** : elles sont créées automatiquement au démarrage du backend (`synchronize`). Avant une vraie mise en production, il faudra passer à des migrations TypeORM.

## Dépannage

- `JWT_SECRET` manquant : Compose s'arrête avec un message d'erreur, ajoutez la variable dans `.env`.
- Le backend redémarre en boucle : `docker compose logs backend` (souvent un mot de passe de base qui ne correspond plus au volume existant : `docker compose down -v` puis relancer).
- Les pages s'ouvrent mais « Impossible de joindre l'API » : vérifiez `PUBLIC_API_URL` et que le port 3001 est bien publié.
