import { z } from "zod";

export const kawasanSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(80),
});

export const kawasanMateriQuerySchema = z.object({
  kategori: z.string().trim().min(1).max(80).optional(),
});
