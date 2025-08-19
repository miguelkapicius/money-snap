import z from "zod";

export const Convert200Schema = z.object({
  success: z.boolean(),
  terms: z.string(),
  privacy: z.string(),
  query: z.object({
    from: z.string(),
    to: z.string(),
    amount: z.number(),
  }),
  info: z.object({
    timestamp: z.number(),
    quote: z.number(),
  }),
  result: z.number(),
});
