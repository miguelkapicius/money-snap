import { createClient } from "redis";
import { env } from "../env.ts";

export const client = createClient({
  url: `redis://${env.REDIS_HOST || "127.0.0.1"}:${env.REDIS_PORT || 6379}`,
});
