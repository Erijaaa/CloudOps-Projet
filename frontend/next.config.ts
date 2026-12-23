import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Génère un serveur autonome (.next/standalone) : image Docker beaucoup plus légère
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Le frontend vit dans un sous-dossier du dépôt (qui a déjà son propre package-lock.json) :
  // on fixe explicitement la racine pour éviter l'avertissement « multiple lockfiles ».
  outputFileTracingRoot: process.cwd(),
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
