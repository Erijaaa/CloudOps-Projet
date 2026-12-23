# syntax=docker/dockerfile:1

# ---------- Étape 1 : compilation du backend NestJS ----------
FROM node:22-slim AS build
WORKDIR /app

# On copie d'abord les fichiers de dépendances : cette couche est réutilisée tant qu'ils ne changent pas
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# ---------- Étape 2 : image finale, légère ----------
FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./

# Le conteneur ne tourne pas en root
USER 1000:1000
EXPOSE 3001

# Healthcheck : une réponse HTTP < 500 prouve que l'API tourne et a atteint la base (même un 404 sur « / »)
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3001)).then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"]

CMD ["node", "dist/main.js"]
