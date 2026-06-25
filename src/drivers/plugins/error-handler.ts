import type { FastifyInstance } from "fastify";

import { AppError } from "../../application/errors";

type HttpError = Error & { statusCode?: number };

export const registerErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler<HttpError>((error, _req, res) => {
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
