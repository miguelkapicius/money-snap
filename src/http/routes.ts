import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod";
import z, { unknown } from "zod";
import { env } from "../env.ts";
import { client } from "../redis/redis.ts";
import { Currencies200Schema } from "../schemas/currencies.schema.ts";
import { Convert200Schema } from "../schemas/convert.schema.ts";

export const routes: FastifyPluginCallbackZod = async (app) => {
  await client.connect();

  app.get(
    "/convert",
    {
      schema: {
        tags: ["Convert"],
        description: "Convert currencies",
        querystring: z.object({
          from: z.string().min(3).max(3).toUpperCase(),
          to: z.string().min(3).max(3).toUpperCase(),
          amount: z.coerce.number().positive(),
        }),
        response: {
          200: Convert200Schema,
          500: z.object({
            error: z.unknown(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { amount, from, to } = request.query;

      const cacheKey = `convert:${from}:${to}:${amount}`;

      try {
        const cached = await client.get(cacheKey);

        if (cached) {
          return reply.status(200).send(JSON.parse(cached));
        }

        const response = await fetch(
          `https://api.exchangerate.host/convert?access_key=${env.EXCHANGE_API_KEY}&from=${from}&to=${to}&amount=${amount}`
        );

        const responseData = await response.json();
        const data = Convert200Schema.parse(responseData);

        await client.set(cacheKey, JSON.stringify(data), {
          expiration: {
            type: "EX",
            value: 86400, // 24 hours
          },
        });

        return reply.status(200).send(data);
      } catch (error) {
        console.log(error);
        reply.status(500).send({ error });
      }
    }
  );

  app.get(
    "/currencies",
    {
      schema: {
        tags: ["Currencies"],
        description: "List avaiable currencies",
        response: {
          200: Currencies200Schema,
          500: z.object({
            error: z.unknown(),
          }),
        },
      },
    },
    async (request, reply) => {
      const cacheKey = `currencies`;

      try {
        const cached = await client.get(cacheKey);

        if (cached) {
          return reply.status(200).send(JSON.parse(cached));
        }

        const response = await fetch(
          `https://api.exchangerate.host/list?access_key=${env.EXCHANGE_API_KEY}`
        );

        const responseData = await response.json();
        const data = Currencies200Schema.parse(responseData);

        await client.set(cacheKey, JSON.stringify(data), {
          expiration: {
            type: "EX",
            value: 86400, // 24 hours
          },
        });

        return reply.status(200).send(data);
      } catch (error) {
        console.log(error);
        reply.status(500).send({ error });
      }
    }
  );
};
