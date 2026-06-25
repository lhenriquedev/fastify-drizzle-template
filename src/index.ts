import { env } from "./config/env";
import { buildApp } from "./drivers/app";
import { pool } from "./resources/db/client";

const app = buildApp();

await app.ready();

await app.listen({ port: env.PORT, host: "0.0.0.0" });

app.log.info(`Documentation running at http://localhost:${env.PORT}/docs`);

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}, shutting down...`);
  await app.close();
  await pool.end();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
