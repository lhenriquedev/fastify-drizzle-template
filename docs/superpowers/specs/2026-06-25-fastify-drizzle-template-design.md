# Design — fastify-drizzle-template

**Date:** 2026-06-25
**Status:** Approved (Tier A scope)

## Goal

Create a **new** project `fastify-drizzle-template` in `backend/fastify-drizzle-template/`,
derived from `solid-masterclass-v2` (which stays untouched as reference). Reproduce the layered
architecture and the `User` feature as the "golden" reference, fixing the bugs and removing the
dead code found in the source, and add a focused set of best-practice foundations (Tier A). The
result is a reusable **GitHub template repo**: ready to clone via "Use this template" / `degit`
to start a new backend service quickly, while documenting how to extend it.

## Scope decisions (locked)

- **Template style:** Hybrid — clean scaffold + short docs on how to add a feature.
- **Reference feature:** Keep `User` + `CreateUser` (`POST /users`) as the canonical example.
  No auth/login, no extra read endpoints.
- **Location/reuse:** New project at `backend/fastify-drizzle-template/`, derived from
  `solid-masterclass-v2` (source repo untouched) → published as a GitHub template repo.
- **Best-practice tier:** **Tier A — Essential only.** Tier B/C explicitly out of scope.

## Target structure (`src/`)

```
src/
├── index.ts                      # bootstrap: build + listen + graceful shutdown
├── config/
│   └── env.ts                    # Zod-validated env (DATABASE_URL, PORT, NODE_ENV)
├── drivers/
│   ├── app.ts                    # buildApp: register plugins + error handler + routes
│   ├── app.test.ts               # kept, updated to new paths
│   ├── plugins/
│   │   ├── swagger.ts            # isolated swagger + swagger-ui registration
│   │   └── error-handler.ts      # central setErrorHandler (maps errors -> HTTP)
│   └── routes/
│       ├── health.ts             # GET /health (DB ping)
│       └── users.ts              # POST /users (no try/catch)
├── application/
│   ├── entities/User.ts
│   ├── errors/index.ts           # + AppError base (statusCode + clientMessage)
│   ├── factories/index.ts
│   └── usecases/CreateUser.ts
└── resources/
    ├── db/
    │   ├── client.ts             # drizzle client, consumes config/env
    │   └── schema.ts
    ├── repositories/UserRepository.ts
    └── notifications/index.ts    # Strategy pattern (kept)
```

`resources/daos/UserDAO.ts` is **removed** (redundant duplicate of `UserRepository`, typed with `any`).

## Key changes

### 1. Central error handler (OCP)

- `application/errors/index.ts` gains an abstract `AppError extends Error` base with:
  - `statusCode: number` and `clientMessage: string` (what's safe to return to the client).
- Existing errors extend it:
  - `PasswordDoNotMatchError` → 400, "Passwords do not match"
  - `EmailAlreadyExistsError` → 409, "E-mail já cadastrado"
  - `InvalidMarketingPreferredChannelError` → 400, "Invalid marketing preferred channel"
  - `UserCreationError` → 500, "Erro ao criar usuário" (kept; treated as internal)
- `drivers/plugins/error-handler.ts` registers `app.setErrorHandler`:
  - If `error instanceof AppError` → respond `{ error: error.clientMessage }` with `error.statusCode`.
  - Else → log and respond 500 `{ error: "Erro interno" }`.
- `routes/users.ts` handler drops all try/catch and just `throw`s / returns. Adding a new error
  type no longer requires touching the route.
- **Note:** the current test `POST /users — 500 internal error` (duplicate phone via DB unique
  constraint) must still return 500. The raw Drizzle/pg error is not an `AppError`, so the fallback
  branch returns 500 — behavior preserved.

### 2. Env validation

- `config/env.ts` parses `process.env` with a Zod schema at boot and exports a typed `env`:
  - `DATABASE_URL: z.string().url()`
  - `PORT: z.coerce.number().default(4949)`
  - `NODE_ENV: z.enum(["development", "test", "production"]).default("development")`
- On parse failure: print the issues and `process.exit(1)` (fail fast).
- `resources/db/client.ts` and `drizzle.config.ts` consume `env` instead of `process.env.X!`.

### 3. Drizzle config fix + migrations

- Fix `drizzle.config.ts` schema path: `./src/db/schema.ts` → `./src/resources/db/schema.ts`.
- Add scripts: `db:generate`, `db:migrate`, `db:push`.
- Generate the initial migration into `./drizzle`.

### 4. Health check + graceful shutdown

- `routes/health.ts`: `GET /health` runs a lightweight DB ping (`SELECT 1`). Returns
  `200 { status: "ok" }` or `503 { status: "error" }` if the DB is unreachable.
- `index.ts`: listen on `env.PORT`, handle `SIGTERM`/`SIGINT` → `await app.close()` → exit.

### 5. Logger

- Enable Fastify's native pino logger in `buildApp`.
- Dev: pretty transport (`pino-pretty`). Test/prod: default JSON. Gated on `env.NODE_ENV`.
  (Adds `pino-pretty` as the single new dev dependency.)

### 6. Docs + template-ization

- `README.md`: stack, architecture/layers explanation, request flow diagram, **"How to add a new
  feature"** step-by-step (entity → repository interface+impl → usecase → route → wire in app),
  and command reference.
- `.env.example`: `DATABASE_URL`, `PORT`, `NODE_ENV`.
- `package.json`: `name` → `fastify-drizzle-template`, fill `description`.
- Mark repo as GitHub template (manual via GitHub settings or `gh repo edit --template`).

## Request flow (reference)

```
HTTP request
  → route (Zod body validation via fastify-type-provider-zod)
  → usecase (business rules; depends on UserRepository interface — DIP)
  → repository (Drizzle implementation)
  → Postgres
Errors bubble up as AppError → setErrorHandler → HTTP response.
```

## Testing

- Keep `drivers/app.test.ts`; update import paths (route extraction) only.
- Tests run against the Postgres from `docker-compose.yml` (current behavior). No isolated test DB
  setup — that's Tier B, out of scope.
- All existing test expectations (201/400/409/500 cases, schema validation, hashed password,
  marketing channels) must still pass unchanged.

## Out of scope (Tier B/C)

App Dockerfile, compose app service, isolated vitest/test-DB setup, prettier/husky/lint-staged,
GitHub Actions CI, CORS/helmet/rate-limit, per-environment config layering.

## Success criteria

- `pnpm install`, `docker compose up -d db`, `pnpm db:migrate`, `pnpm dev` boots the service.
- `pnpm test` passes (all existing cases green).
- `pnpm lint` and `tsc --noEmit` clean.
- `GET /health` returns 200; `POST /users` works end-to-end with Swagger at `/docs`.
- README explains how to add a new feature; repo usable as a GitHub template.
