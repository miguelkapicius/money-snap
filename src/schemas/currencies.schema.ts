import z from "zod";

export const Currencies200Schema = z.object({
  success: z.boolean(),
  terms: z.string(),
  privacy: z.string(),
  currencies: z.record(z.string(), z.string()),
});
