# fastify-drizzle-template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a new, reusable Fastify + Drizzle + Postgres backend template (`backend/fastify-drizzle-template/`) derived from `solid-masterclass-v2`, with bugs fixed, dead code removed, and Tier A best-practice foundations, ready to publish as a GitHub template repo.

**Architecture:** Layered SOLID architecture. `drivers/` (Fastify HTTP: app, plugins, routes) → `application/` (entities, errors, usecases, factories — business rules, depends on interfaces / DIP) → `resources/` (db client+schema, repositories, notifications). A central Fastify error handler maps domain `AppError`s to HTTP responses (OCP). Env is Zod-validated at boot.

**Tech Stack:** Node 22+ (ESM), TypeScript, Fastify 5, `fastify-type-provider-zod`, Zod 4, Drizzle ORM + `pg` (Postgres 17), bcrypt, `@fastify/swagger` + swagger-ui, Vitest + supertest, ESLint flat config, tsx, pnpm, Docker Compose.

## Global Constraints

- `"type": "module"` (ESM) — all imports use ESM, no `require`.
- Package name: `fastify-drizzle-template`. packageManager: `pnpm@10.32.1`.
- TypeScript `strict: true`, `moduleResolution: "Bundler"`, target ES2022.
- No `any` in committed code (DAO with `any` is removed; eslint `@typescript-eslint/recommended` active).
- HTTP server port from `env.PORT` (default `4949`). Swagger UI at `/docs`.
- Source repo `solid-masterclass-v2` MUST remain untouched.
- All work happens inside `backend/fastify-drizzle-template/`.
- Reference file paths below are relative to `backend/fastify-drizzle-template/`.

---

### Task 1: Project scaffold + tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `eslint.config.js`
- Create: `docker-compose.yml`
- Create: `.gitignore`
- Create: `.env.example`

**Interfaces:**
- Consumes: nothing.
- Produces: installable project; scripts `dev`, `build`, `start`, `test`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:push`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "fastify-drizzle-template",
  "version": "1.0.0",
  "description": "Opinionated Fastify + Drizzle + Postgres backend template with a layered SOLID architecture.",
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "dev": "tsx --watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push"
  },
  "keywords": ["fastify", "drizzle", "postgres", "template", "typescript"],
  "license": "MIT",
  "packageManager": "pnpm@10.32.1",
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/bcrypt": "6.0.0",
    "@types/node": "^25.9.1",
    "@types/pg": "^8.20.0",
    "@types/supertest": "7.2.0",
    "drizzle-kit": "^0.31.10",
    "eslint": "^10.4.1",
    "eslint-plugin-simple-import-sort": "^13.0.0",
    "globals": "^17.6.0",
    "pino-pretty": "^13.0.0",
    "tsx": "4.22.4",
    "typescript": "^6.0.3",
    "typescript-eslint": "^8.60.1",
    "vitest": "4.1.8"
  },
  "dependencies": {
    "@fastify/swagger": "9.7.0",
    "@fastify/swagger-ui": "5.2.6",
    "bcrypt": "6.0.0",
    "dotenv": "17.4.2",
    "drizzle-orm": "^0.45.2",
    "fastify": "5.8.5",
    "fastify-type-provider-zod": "6.1.0",
    "pg": "^8.21.0",
    "supertest": "7.2.2",
    "zod": "4.4.3"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create `eslint.config.js`**

```js
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  { ignores: ["dist", "drizzle"] },
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js, "simple-import-sort": simpleImportSort },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
  },
  tseslint.configs.recommended,
]);
```

- [ ] **Step 4: Create `docker-compose.yml`**

```yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: app
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

- [ ] **Step 5: Create `.gitignore`**

```gitignore
node_modules
dist
.env
*.log
```

- [ ] **Step 6: Create `.env.example`**

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app
PORT=4949
NODE_ENV=development
```

- [ ] **Step 7: Install dependencies**

Run: `cd backend/fastify-drizzle-template && pnpm install`
Expected: dependencies install, `pnpm-lock.yaml` created, exit 0.

- [ ] **Step 8: Verify lint runs (no source yet → no errors)**

Run: `pnpm lint`
Expected: exit 0 (nothing to lint or clean).

- [ ] **Step 9: Init git + commit**

```bash
cd backend/fastify-drizzle-template
git init
cp .env.example .env
git add -A
git commit -m "chore: scaffold project tooling and config"
```

---

### Task 2: Env validation + DB client + schema + drizzle config

**Files:**
- Create: `src/config/env.ts`
- Create: `src/resources/db/schema.ts`
- Create: `src/resources/db/client.ts`
- Create: `drizzle.config.ts`

**Interfaces:**
- Consumes: nothing (only `process.env`).
- Produces:
  - `env: { DATABASE_URL: string; PORT: number; NODE_ENV: "development"|"test"|"production" }` from `src/config/env.ts`.
  - `db` (drizzle node-postgres instance) from `src/resources/db/client.ts`.
  - `usersTable` from `src/resources/db/schema.ts`.

- [ ] **Step 1: Create `src/config/env.ts`**

```ts
import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().int().positive().default(4949),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "Invalid environment variables:",
    z.treeifyError(parsed.error)
  );
  process.exit(1);
}

export const env = parsed.data;
```

- [ ] **Step 2: Create `src/resources/db/schema.ts`**

```ts
import { integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  age: integer("age").notNull(),
  phoneNumber: varchar("phone_number", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  preferredMarketingChannel: varchar("preferred_marketing_channel", {
    length: 255,
  })
    .notNull()
    .default("email"),
});
```

- [ ] **Step 3: Create `src/resources/db/client.ts`**

```ts
import { drizzle } from "drizzle-orm/node-postgres";

import { env } from "../../config/env";

export const db = drizzle(env.DATABASE_URL);
```

- [ ] **Step 4: Create `drizzle.config.ts` (schema path correct — source repo bug fixed)**

```ts
import "dotenv/config";

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/resources/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

- [ ] **Step 5: Start Postgres + generate migration**

```bash
cd backend/fastify-drizzle-template
docker compose up -d db
pnpm db:generate
```
Expected: a SQL migration file appears under `./drizzle/` defining the `users` table.

- [ ] **Step 6: Apply migration**

Run: `pnpm db:migrate`
Expected: migration applied, exit 0.

- [ ] **Step 7: Typecheck**

Run: `pnpm typecheck`
Expected: exit 0.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add env validation, db client, schema and migrations"
```

---

### Task 3: Application layer — entity, errors (AppError base), notifications, factory, repository

**Files:**
- Create: `src/application/entities/User.ts`
- Create: `src/application/errors/index.ts`
- Create: `src/resources/notifications/index.ts`
- Create: `src/application/factories/index.ts`
- Create: `src/resources/repositories/UserRepository.ts`

**Interfaces:**
- Consumes: `usersTable`, `db` (Task 2).
- Produces:
  - `interface User` (id, name, age, phoneNumber, email, password, preferredMarketingChannel).
  - `abstract class AppError extends Error` with `abstract statusCode: number` and `abstract clientMessage: string`.
  - Concrete errors: `PasswordDoNotMatchError` (400), `EmailAlreadyExistsError` (409), `InvalidMarketingPreferredChannelError` (400), `UserCreationError` (500).
  - `interface SendNotificationStrategy { send(): Promise<void> }` + four implementations.
  - `SendNotificationFactory.create(channel: string): SendNotificationStrategy`.
  - `interface UserRepository { findByEmail(email): Promise<User|null>; create(user: User): Promise<User> }` + `UserRepositoryDrizzle`.

- [ ] **Step 1: Create `src/application/entities/User.ts`**

```ts
export interface User {
  id: string;
  name: string;
  age: number;
  phoneNumber: string;
  email: string;
  password: string;
  preferredMarketingChannel: string;
}
```

- [ ] **Step 2: Create `src/application/errors/index.ts` (AppError base added)**

```ts
export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly clientMessage: string;
}

export class PasswordDoNotMatchError extends AppError {
  readonly statusCode = 400;
  readonly clientMessage = "Passwords do not match";
  constructor() {
    super("Passwords do not match");
  }
}

export class EmailAlreadyExistsError extends AppError {
  readonly statusCode = 409;
  readonly clientMessage = "E-mail já cadastrado";
  constructor() {
    super("Email already exists");
  }
}

export class InvalidMarketingPreferredChannelError extends AppError {
  readonly statusCode = 400;
  readonly clientMessage = "Invalid marketing preferred channel";
  constructor() {
    super("Invalid marketing preferred channel");
  }
}

export class UserCreationError extends AppError {
  readonly statusCode = 500;
  readonly clientMessage = "Erro ao criar usuário";
  constructor() {
    super("Error creating user");
  }
}
```

- [ ] **Step 3: Create `src/resources/notifications/index.ts` (Strategy pattern)**

```ts
// Strategy Pattern

export interface SendNotificationStrategy {
  send(): Promise<void>;
}

export class SendWhatsAppNotification implements SendNotificationStrategy {
  async send(): Promise<void> {
    return Promise.resolve();
  }
}

export class SendEmailNotification implements SendNotificationStrategy {
  async send(): Promise<void> {
    return Promise.resolve();
  }
}

export class SendSMSNotification implements SendNotificationStrategy {
  async send(): Promise<void> {
    return Promise.resolve();
  }
}

export class SendPushNotification implements SendNotificationStrategy {
  async send(): Promise<void> {
    return Promise.resolve();
  }
}
```

- [ ] **Step 4: Create `src/application/factories/index.ts`**

```ts
import {
  SendEmailNotification,
  SendNotificationStrategy,
  SendPushNotification,
  SendSMSNotification,
  SendWhatsAppNotification,
} from "../../resources/notifications";

export class SendNotificationFactory {
  static create(channel: string): SendNotificationStrategy {
    switch (channel) {
      case "email":
        return new SendEmailNotification();
      case "sms":
        return new SendSMSNotification();
      case "push":
        return new SendPushNotification();
      case "whatsapp":
        return new SendWhatsAppNotification();
      default:
        throw new Error("Invalid channel");
    }
  }
}
```

- [ ] **Step 5: Create `src/resources/repositories/UserRepository.ts`**

```ts
import { eq } from "drizzle-orm";

import { User } from "../../application/entities/User";
import { db } from "../db/client";
import { usersTable } from "../db/schema";

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  create(user: User): Promise<User>;
}

export class UserRepositoryDrizzle implements UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const [existingUser] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));
    return existingUser ?? null;
  }

  async create(user: User): Promise<User> {
    const [created] = await db.insert(usersTable).values(user).returning();
    return created;
  }
}
```

- [ ] **Step 6: Typecheck + lint**

Run: `pnpm typecheck && pnpm lint`
Expected: exit 0.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add domain entity, errors, notifications, factory and repository"
```

---

### Task 4: CreateUser usecase

**Files:**
- Create: `src/application/usecases/CreateUser.ts`

**Interfaces:**
- Consumes: `UserRepository` (Task 3), errors (Task 3), `SendNotificationFactory` (Task 3).
- Produces: `class CreateUser` with `constructor(userRepository: UserRepository)` and `execute(input: InputDTO): Promise<OutputDTO>`.
  - `InputDTO`: name, age, phoneNumber, email, password, passwordConfirmation, preferredMarketingChannel.
  - `OutputDTO`: id, name, age, phoneNumber, email, preferredMarketingChannel (no password).

- [ ] **Step 1: Create `src/application/usecases/CreateUser.ts`**

```ts
import bcrypt from "bcrypt";

import { UserRepository } from "../../resources/repositories/UserRepository";
import {
  EmailAlreadyExistsError,
  InvalidMarketingPreferredChannelError,
  PasswordDoNotMatchError,
  UserCreationError,
} from "../errors";
import { SendNotificationFactory } from "../factories";

interface InputDTO {
  name: string;
  age: number;
  phoneNumber: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  preferredMarketingChannel: string;
}

interface OutputDTO {
  id: string;
  name: string;
  age: number;
  phoneNumber: string;
  email: string;
  preferredMarketingChannel: string;
}

export class CreateUser {
  constructor(private userRepository: UserRepository) {}

  async execute(input: InputDTO): Promise<OutputDTO> {
    if (input.password !== input.passwordConfirmation) {
      throw new PasswordDoNotMatchError();
    }
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new EmailAlreadyExistsError();
    }
    if (
      !["email", "sms", "push", "whatsapp"].includes(
        input.preferredMarketingChannel
      )
    ) {
      throw new InvalidMarketingPreferredChannelError();
    }
    const user = await this.userRepository.create({
      id: crypto.randomUUID(),
      name: input.name,
      age: input.age,
      phoneNumber: input.phoneNumber,
      email: input.email,
      password: await bcrypt.hash(input.password, 10),
      preferredMarketingChannel: input.preferredMarketingChannel,
    });
    if (!user) {
      throw new UserCreationError();
    }
    await SendNotificationFactory.create(
      input.preferredMarketingChannel
    ).send();
    return {
      id: user.id,
      name: user.name,
      age: user.age,
      phoneNumber: user.phoneNumber,
      email: user.email,
      preferredMarketingChannel: user.preferredMarketingChannel,
    };
  }
}
```

- [ ] **Step 2: Typecheck**

Run: `pnpm typecheck`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add CreateUser usecase"
```

---

### Task 5: Drivers — plugins (swagger, error-handler), routes (health, users), app, bootstrap

**Files:**
- Create: `src/drivers/plugins/swagger.ts`
- Create: `src/drivers/plugins/error-handler.ts`
- Create: `src/drivers/routes/health.ts`
- Create: `src/drivers/routes/users.ts`
- Create: `src/drivers/app.ts`
- Create: `src/index.ts`

**Interfaces:**
- Consumes: `CreateUser` (Task 4), `UserRepositoryDrizzle` (Task 3), `AppError` (Task 3), `db` (Task 2), `env` (Task 2).
- Produces:
  - `registerSwagger(app: FastifyInstance): void`
  - `registerErrorHandler(app: FastifyInstance): void`
  - `healthRoutes(app: FastifyInstance): void` → `GET /health`
  - `userRoutes(app: ZodTypeProvider FastifyInstance): void` → `POST /users`
  - `buildApp(): FastifyInstance`

- [ ] **Step 1: Create `src/drivers/plugins/swagger.ts`**

```ts
import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUI from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { jsonSchemaTransform } from "fastify-type-provider-zod";

export const registerSwagger = (app: FastifyInstance): void => {
  app.register(fastifySwagger, {
    openapi: {
      info: {
        title: "fastify-drizzle-template",
        description: "Sample backend service",
        version: "1.0.0",
      },
      servers: [],
    },
    transform: jsonSchemaTransform,
  });

  app.register(fastifySwaggerUI, {
    routePrefix: "/docs",
  });
};
```

- [ ] **Step 2: Create `src/drivers/plugins/error-handler.ts`**

```ts
import type { FastifyInstance } from "fastify";

import { AppError } from "../../application/errors";

export const registerErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler((error, _req, res) => {
    if (error instanceof AppError) {
      return res.status(error.statusCode).send({ error: error.clientMessage });
    }
    // Zod validation errors carry statusCode 400 from fastify-type-provider-zod
    if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
      return res.status(error.statusCode).send({ error: error.message });
    }
    app.log.error(error);
    return res.status(500).send({ error: "Erro ao criar usuário" });
  });
};
```

> **Note:** The fallback message is `"Erro ao criar usuário"` to preserve the source repo's
> 500-case test (duplicate-phone DB constraint → 500). When reusing the template for non-user
> domains, change this to a generic `"Erro interno"`.

- [ ] **Step 3: Create `src/drivers/routes/health.ts`**

```ts
import { sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";

import { db } from "../../resources/db/client";

export const healthRoutes = (app: FastifyInstance): void => {
  app.get("/health", async (_req, res) => {
    try {
      await db.execute(sql`SELECT 1`);
      return res.status(200).send({ status: "ok" });
    } catch {
      return res.status(503).send({ status: "error" });
    }
  });
};
```

- [ ] **Step 4: Create `src/drivers/routes/users.ts` (no try/catch — errors bubble to handler)**

```ts
import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod/v4";

import { CreateUser } from "../../application/usecases/CreateUser";
import { UserRepositoryDrizzle } from "../../resources/repositories/UserRepository";

export const userRoutes = (app: FastifyInstance): void => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/users",
    schema: {
      body: z.object({
        name: z.string().trim().min(1),
        age: z.number().int().min(18).max(100),
        phoneNumber: z.string().startsWith("+55").trim().min(1),
        email: z.email(),
        password: z.string().min(8),
        passwordConfirmation: z.string().min(8),
        preferredMarketingChannel: z.enum([
          "email",
          "sms",
          "push",
          "whatsapp",
        ]),
      }),
      response: {
        201: z.object({
          id: z.uuid(),
          name: z.string(),
          age: z.number(),
          phoneNumber: z.string(),
          email: z.string(),
          preferredMarketingChannel: z.string(),
        }),
        400: z.object({ error: z.string() }),
        409: z.object({ error: z.string() }),
        500: z.object({ error: z.string() }),
      },
    },
    handler: async (req, res) => {
      const createUser = new CreateUser(new UserRepositoryDrizzle());
      const output = await createUser.execute(req.body);
      return res.status(201).send(output);
    },
  });
};
```

- [ ] **Step 5: Create `src/drivers/app.ts`**

```ts
import fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";

import { env } from "../config/env";
import { registerErrorHandler } from "./plugins/error-handler";
import { registerSwagger } from "./plugins/swagger";
import { healthRoutes } from "./routes/health";
import { userRoutes } from "./routes/users";

export const buildApp = () => {
  const app = fastify({
    logger:
      env.NODE_ENV === "development"
        ? { transport: { target: "pino-pretty" } }
        : env.NODE_ENV === "test"
          ? false
          : true,
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  registerSwagger(app);
  registerErrorHandler(app);

  app.after(() => {
    healthRoutes(app);
    userRoutes(app);
  });

  return app;
};
```

- [ ] **Step 6: Create `src/index.ts` (bootstrap + graceful shutdown)**

```ts
import { env } from "./config/env";
import { buildApp } from "./drivers/app";

const app = buildApp();

await app.ready();

await app.listen({ port: env.PORT, host: "0.0.0.0" });

app.log.info(`Documentation running at http://localhost:${env.PORT}/docs`);

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}, shutting down...`);
  await app.close();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
```

- [ ] **Step 7: Typecheck + lint**

Run: `pnpm typecheck && pnpm lint`
Expected: exit 0.

- [ ] **Step 8: Manual smoke test**

```bash
docker compose up -d db
pnpm db:migrate
pnpm dev
```
In another shell:
```bash
curl -s localhost:4949/health        # {"status":"ok"}
curl -s -X POST localhost:4949/users -H 'content-type: application/json' \
  -d '{"name":"John","age":20,"phoneNumber":"+5511999999999","email":"j@e.com","password":"password123","passwordConfirmation":"password123","preferredMarketingChannel":"email"}'
# 201 with user fields, no password
```
Expected: `/health` → ok; `/users` → 201. Stop dev server after.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add http drivers, central error handler, health and users routes"
```

---

### Task 6: Integration tests (port + verify full suite green)

**Files:**
- Create: `src/drivers/app.test.ts`

**Interfaces:**
- Consumes: `buildApp` (Task 5), `db` + `usersTable` (Task 2).
- Produces: passing Vitest integration suite.

- [ ] **Step 1: Create `src/drivers/app.test.ts`**

```ts
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { db } from "../resources/db/client";
import { usersTable } from "../resources/db/schema";
import { buildApp } from "./app";

const validBody = {
  name: "John Doe",
  age: 20,
  phoneNumber: "+5511999999999",
  email: "john@example.com",
  password: "password123",
  passwordConfirmation: "password123",
  preferredMarketingChannel: "email" as const,
};

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await db.delete(usersTable);
});

const post = (body: unknown) =>
  request(app.server)
    .post("/users")
    .send(body as object);

const findByEmail = async (email: string) => {
  const [row] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));
  return row;
};

describe("GET /health", () => {
  it("returns 200 ok", async () => {
    const res = await request(app.server).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("POST /users — success", () => {
  it("creates a user and returns 201 with the public fields (no password)", async () => {
    const res = await post(validBody);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: validBody.name,
      email: validBody.email,
      age: validBody.age,
      phoneNumber: validBody.phoneNumber,
      preferredMarketingChannel: validBody.preferredMarketingChannel,
    });
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body).not.toHaveProperty("password");
  });

  it("persists the user in the database", async () => {
    await post(validBody);

    const row = await findByEmail(validBody.email);
    expect(row).toBeDefined();
    expect(row).toMatchObject({
      name: validBody.name,
      email: validBody.email,
      age: validBody.age,
      phoneNumber: validBody.phoneNumber,
      preferredMarketingChannel: validBody.preferredMarketingChannel,
    });
  });

  it("stores the password hashed, not in plain text", async () => {
    await post(validBody);

    const row = await findByEmail(validBody.email);
    expect(row.password).not.toBe(validBody.password);
    await expect(
      bcrypt.compare(validBody.password, row.password)
    ).resolves.toBe(true);
  });

  it.each(["email", "sms", "push", "whatsapp"] as const)(
    "creates a user with the %s marketing channel",
    async (channel) => {
      const res = await post({
        ...validBody,
        preferredMarketingChannel: channel,
      });

      expect(res.status).toBe(201);
      expect(res.body.preferredMarketingChannel).toBe(channel);

      const row = await findByEmail(validBody.email);
      expect(row.preferredMarketingChannel).toBe(channel);
    }
  );
});

describe("POST /users — 400 password mismatch", () => {
  it("returns 400 when password !== passwordConfirmation", async () => {
    const res = await post({
      ...validBody,
      passwordConfirmation: "different123",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Passwords do not match" });
  });

  it("does not persist anything when passwords mismatch", async () => {
    await post({ ...validBody, passwordConfirmation: "different123" });

    expect(await findByEmail(validBody.email)).toBeUndefined();
  });
});

describe("POST /users — 409 e-mail already registered", () => {
  it("returns 409 when the e-mail already exists", async () => {
    const first = await post(validBody);
    expect(first.status).toBe(201);

    const res = await post({
      ...validBody,
      phoneNumber: "+5511888888888",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "E-mail já cadastrado" });
  });

  it("keeps only the original user (no duplicate inserted)", async () => {
    await post(validBody);
    await post({ ...validBody, phoneNumber: "+5511888888888" });

    const rows = await db.select().from(usersTable);
    expect(rows).toHaveLength(1);
  });
});

describe("POST /users — 500 internal error", () => {
  it("returns 500 when a DB constraint throws (duplicate phone, new e-mail)", async () => {
    const first = await post(validBody);
    expect(first.status).toBe(201);

    const res = await post({
      ...validBody,
      email: "jane@example.com",
    });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Erro ao criar usuário" });
  });
});

describe("POST /users — 400 schema validation", () => {
  const cases: Array<[string, Record<string, unknown>]> = [
    ["name missing", omit(validBody, "name")],
    ["name empty", { ...validBody, name: "   " }],
    ["age below 18", { ...validBody, age: 11 }],
    ["age not a number", { ...validBody, age: "20" }],
    [
      "phoneNumber missing the +55 prefix",
      { ...validBody, phoneNumber: "11999999999" },
    ],
    ["phoneNumber empty", { ...validBody, phoneNumber: "" }],
    ["email invalid", { ...validBody, email: "not-an-email" }],
    ["email missing", omit(validBody, "email")],
    [
      "password shorter than 8",
      { ...validBody, password: "short", passwordConfirmation: "short" },
    ],
    [
      "passwordConfirmation shorter than 8",
      { ...validBody, passwordConfirmation: "short" },
    ],
    [
      "preferredMarketingChannel invalid",
      { ...validBody, preferredMarketingChannel: "carrier-pigeon" },
    ],
    [
      "preferredMarketingChannel missing",
      omit(validBody, "preferredMarketingChannel"),
    ],
    ["empty body", {}],
  ];

  it.each(cases)("returns 400 when %s", async (_label, body) => {
    const res = await post(body);

    expect(res.status).toBe(400);
    const rows = await db.select().from(usersTable);
    expect(rows).toHaveLength(0);
  });
});

function omit<T extends Record<string, unknown>>(obj: T, key: keyof T) {
  const clone = { ...obj };
  delete clone[key];
  return clone;
}
```

- [ ] **Step 2: Ensure DB is up and migrated**

```bash
docker compose up -d db
pnpm db:migrate
```
Expected: exit 0.

- [ ] **Step 3: Run the full test suite**

Run: `pnpm test --run`
Expected: ALL tests pass (health, 201 success cases, 400 mismatch, 409 duplicate email, 500 duplicate phone, schema validation cases).

> If the 500-case test fails, verify `error-handler.ts` falls through to 500 for non-`AppError`
> (raw pg unique-constraint error) and that its message is `"Erro ao criar usuário"`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "test: add integration tests for users and health endpoints"
```

---

### Task 7: README + template-ization

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: nothing.
- Produces: docs + repo marked as GitHub template.

- [ ] **Step 1: Create `README.md`**

````markdown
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
````

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "docs: add README with architecture and feature guide"
```

- [ ] **Step 3: Mark as GitHub template (manual / requires remote)**

After pushing to GitHub:
```bash
gh repo edit --template
```
Or: GitHub repo → Settings → check "Template repository".
Expected: repo becomes usable via "Use this template" / `degit`.

> This step needs a GitHub remote and `gh` auth; it is documented here but executed by the user
> when they publish the repo.

---

## Notes for the executor

- Run all commands from `backend/fastify-drizzle-template/`.
- Tests and `db:migrate` require `docker compose up -d db` first.
- Keep `solid-masterclass-v2` untouched — it is the reference source only.
