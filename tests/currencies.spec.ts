import { describe } from "@jest/globals";
import request from "supertest";
import { app } from "../src/server.ts";
import { Currencies200Schema } from "../src/schemas/currencies.schema.ts";
import { client } from "../src/redis/redis.ts";

beforeAll(async () => {
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("GET /currencies", () => {
  it("should parse correctly", async () => {
    const res = await request(app.server).get("/currencies");

    expect(res.status).toBe(200);
    const data = Currencies200Schema.parse(res.body);
    expect(data).not.toBeNull();
  });

  it("should get response from cache", async () => {
    const res1 = await request(app.server).get("/currencies");

    expect(res1.status).toBe(200);

    const cacheKey = "currencies";
    const cachedValue = await client.get(cacheKey);
    expect(cachedValue).not.toBeNull();

    const res2 = await request(app.server).get("/currencies");

    expect(res2.status).toBe(200);
    expect(res2.body).toEqual(JSON.parse(cachedValue!));
  });
});
