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
