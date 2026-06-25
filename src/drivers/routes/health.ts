import { sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";

import { db } from "../../resources/db/client";

export const healthRoutes = (app: FastifyInstance): void => {
  app.get("/health", async (req, res) => {
    try {
      await db.execute(sql`SELECT 1`);
      return res.status(200).send({ status: "ok" });
    } catch (err) {
      req.log.error(err, "health check failed");
      return res.status(503).send({ status: "error" });
    }
  });
};
