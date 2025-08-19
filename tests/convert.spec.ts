import request from "supertest";
import { app } from "../src/server.ts";
import { Convert200Schema } from "../src/schemas/convert.schema.ts";
import { describe, it, expect } from "@jest/globals";
import { client } from "../src/redis/redis.ts";

beforeAll(async () => {
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("GET /convert", () => {
  it("should convert correctly", async () => {
    const response = await request(app.server).get(
      "/convert?from=USD&to=BRL&amount=100"
    );
    const data = Convert200Schema.parse(response.body);

    expect(response.status).toBe(200);
    expect(data.result).toBe(data.info.quote * data.query.amount);
  });

  it("should get response from cache", async () => {
    const res1 = await request(app.server).get(
      "/convert?from=USD&to=BRL&amount=100"
    );

    expect(res1.status).toBe(200);

    const cacheKey = "convert:USD:BRL:100";
    const cachedValue = await client.get(cacheKey);
    expect(cachedValue).not.toBeNull();

    const res2 = await request(app.server).get(
      "/convert?from=USD&to=BRL&amount=100"
    );

    expect(res2.status).toBe(200);
    expect(res2.body).toEqual(JSON.parse(cachedValue!));
  });

  it("should be validation input error", async () => {
    const res = await request(app.server).get(
      "/convert?from=USDZ&to=BRLZ&amount=100"
    );

    expect(res.status).toBe(400);
  });

  it("should be invalid amount error", async () => {
    const res = await request(app.server).get(
      "/convert?from=USD&to=BRL&amount=0"
    );

    expect(res.status).toBe(400);
  });

  it("should convert correctly with higher amount", async () => {
    const response = await request(app.server).get(
      "/convert?from=USD&to=BRL&amount=1000000000000"
    );
    const data = Convert200Schema.parse(response.body);

    expect(response.status).toBe(200);
    expect(data.result).toBe(data.info.quote * data.query.amount);
  });
});
