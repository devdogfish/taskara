# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Use **Bun** as the package manager.

```bash
bun dev          # Start development server
bun run build    # Production build
bun run lint     # Run ESLint (flat config, ESLint 9)
```

### Database

```bash
bunx prisma generate          # Regenerate Prisma client (outputs to app/generated/prisma)
bunx prisma migrate dev       # Run migrations in development
bunx prisma migrate deploy    # Run migrations in production
bunx prisma studio            # Open Prisma Studio GUI
```

Local Postgres via Docker:
```bash
docker run -d --name taskara-db \
  -e POSTGRES_USER=dev \
  -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=taskara \
  -p 5432:5432 \
  postgres:18-alpine
```

## Architecture

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Prisma 7 + `@prisma/adapter-pg` · Tailwind CSS 4

### Key conventions

- **App Router only** — no `pages/` directory. All routes live under `app/`.
- **Tailwind v4** — configured via `@tailwindcss/postcss` in `postcss.config.mjs`; no `tailwind.config.*` file.
- **Prisma client** is generated into `app/generated/prisma` (not the default location). Import from there.
- **Prisma config** lives in `prisma.config.ts` (Bun-native format), not just `prisma/schema.prisma`.
- **`@/*`** path alias maps to the repository root.
- **`DATABASE_URL`** is required in `.env` for Prisma to connect.

### Prisma driver adapter

This project uses `@prisma/adapter-pg` (required by Prisma 7). The client must be instantiated with the adapter — see `.agents/skills/prisma-driver-adapter-implementation/` for the contract details before writing any database client code.
