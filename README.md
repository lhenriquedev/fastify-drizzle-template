# fastify-drizzle-template

Opinionated **Fastify + Drizzle + Postgres** backend template with a layered SOLID
architecture. Use it as a starting point for new backend services.

## Stack

Fastify 5 · Zod 4 (`fastify-type-provider-zod`) · Drizzle ORM + Postgres 17 · bcrypt ·
`@fastify/swagger` · Vitest + supertest · ESLint · tsx · pnpm · Docker Compose.

## Architecture (layers)

```
src/
├── config/         # Zod-validated environment (fail fast at boot)
├── drivers/        # HTTP layer (Fastify)
│   ├── app.ts      # builds the app: plugins + error handler + routes
│   ├── plugins/    # swagger, central error handler
│   └── routes/     # health, users
├── application/    # business rules — depends on interfaces, not implementations (DIP)
│   ├── entities/   # domain types
│   ├── errors/     # AppError base + domain errors (carry statusCode + clientMessage)
│   ├── usecases/   # orchestration (e.g. CreateUser)
│   └── factories/  # strategy selection (e.g. notification channel)
└── resources/      # infrastructure
    ├── db/          # drizzle client + schema
    ├── repositories/# data access behind an interface
    └── notifications/# Strategy pattern implementations
```

**Request flow:** `route (Zod validation) → usecase (rules, DIP) → repository (Drizzle) → Postgres`.
Domain errors bubble up as `AppError` and are mapped to HTTP responses by the central error
handler (`drivers/plugins/error-handler.ts`) — routes contain no try/catch (OCP).

## Getting started

```bash
pnpm install
cp .env.example .env
docker compose up -d db
pnpm db:migrate
pnpm dev          # API + Swagger at http://localhost:4949/docs
```

## Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Run with watch (tsx) |
| `pnpm build` / `pnpm start` | Compile to `dist/` / run compiled |
| `pnpm test` | Vitest (needs Postgres up + migrated) |
| `pnpm lint` / `pnpm typecheck` | ESLint / `tsc --noEmit` |
| `pnpm db:generate` | Generate a migration from the schema |
| `pnpm db:migrate` / `pnpm db:push` | Apply migrations / push schema |

## How to add a new feature

1. **Entity** — add the domain type in `src/application/entities/<Name>.ts`.
2. **Schema** — add the table in `src/resources/db/schema.ts`, then `pnpm db:generate && pnpm db:migrate`.
3. **Repository** — define an `interface` + a Drizzle implementation in
   `src/resources/repositories/<Name>Repository.ts`. The usecase depends on the interface (DIP).
4. **Errors** — for new failure modes, add a class extending `AppError` (set `statusCode` +
   `clientMessage`) in `src/application/errors/index.ts`. No route changes needed (OCP).
5. **Usecase** — add `src/application/usecases/<Action>.ts`; inject the repository via the constructor.
6. **Route** — add `src/drivers/routes/<name>.ts` with a Zod `schema`, instantiate the usecase,
   and `throw` on errors (don't catch — the error handler maps them).
7. **Wire it** — register the route inside `app.after(() => { ... })` in `src/drivers/app.ts`.
8. **Test** — add an integration test in `src/drivers/<name>.test.ts`.

## Reusing for a non-user domain

Replace the `users` example (entity, schema, repository, usecase, route, test) and change the
error-handler fallback message in `drivers/plugins/error-handler.ts` from `"Erro ao criar usuário"`
to a generic `"Erro interno"`.
