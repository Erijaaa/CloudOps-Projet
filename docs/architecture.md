# Analyse
Acteurs : Admin (tout, utilisateurs, suppression), DevOps (création, modification, alertes), Viewer (lecture).

```mermaid
flowchart LR
  Navigateur --> Next[Next.js :3001] --> Nest[API NestJS :3000] --> PG[(PostgreSQL)]
```

```mermaid
erDiagram
  User ||--o{ ProjectMember : a
  Project ||--o{ ProjectMember : contient
  Project |o--o{ Server : regroupe
  Server ||--o{ Application : heberge
  Server ||--o{ Metric : mesure
  Server ||--o{ AlertRule : surveille
  Server ||--o{ Alert : subit
  AlertRule |o--o{ Alert : declenche
```
