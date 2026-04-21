# User Management API - Docker Guide

This project uses 2 Docker Compose files:

- `docker-compose.yml` -> base setup (production-like)
- `docker-compose.dev.yml` -> development overrides

## How They Work Together

When you run:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Docker Compose reads files from left to right:

1. Load `docker-compose.yml` first.
2. Load `docker-compose.dev.yml` second.
3. If the same setting exists in both files, the second file (`dev`) wins.

So the final config is a merge of both files.

## What Comes From Each File

From `docker-compose.yml` (base):

- `api` image/build definition
- `api` port mapping `3000:3000`
- `postgres` service
- database volume and network

From `docker-compose.dev.yml` (override):

- `api` command becomes `npm run dev`
- `NODE_ENV=development`
- source code bind mount for live reload
- extra dev polling environment variables

## Typical Commands

Start development (both files):

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Start production-like (base file only):

```bash
docker compose -f docker-compose.yml up --build -d
```

See the merged final config:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml config
```

Stop containers:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

Stop and remove volumes (fresh database):

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml down -v
```

## Important Note About Database Init Script

Your SQL init scripts run only when Postgres starts with a fresh empty data volume.

If you change files in `init-scripts/`, run:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml down -v
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

This recreates the database and applies init SQL again.
