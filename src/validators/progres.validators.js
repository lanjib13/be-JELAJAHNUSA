import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID harus berupa angka positif"),
});

export const kawasanIdParamSchema = z.object({
  kawasanId: z.coerce.number().int().positive("kawasanId harus berupa angka positif"),
});

export const materiIdParamSchema = z.object({
  materiId: z.coerce.number().int().positive("materiId harus berupa angka positif"),
});

export const kirimJawabanBodySchema = z.object({
  soalId: z.coerce.number().int().positive("soalId harus berupa angka positif"),
  opsiId: z.coerce.number().int().positive("opsiId harus berupa angka positif"),
});
