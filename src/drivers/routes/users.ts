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
