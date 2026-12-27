FROM node:24
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ENV DATABASE_URL=postgresql://x:x@db:5432/x
RUN npx prisma generate && npm run build
CMD sh -c "npx prisma db push && npx prisma db seed && node dist/main"
