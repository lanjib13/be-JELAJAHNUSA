import { JenisPermainan } from "@prisma/client";
import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID harus berupa angka positif"),
});

export const permainanQuerySchema = z.object({
  jenis: z.nativeEnum(JenisPermainan).optional(),
  kawasanId: z.coerce.number().int().positive().optional(),
});

export const cekJawabanBodySchema = z.object({
  opsiId: z.coerce.number().int().positive("opsiId harus berupa angka positif"),
});
