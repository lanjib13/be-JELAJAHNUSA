import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID harus berupa angka positif"),
});

export const createKelasSchema = z.object({
  nama: z.string().trim().min(1, "Nama kelas wajib diisi").max(80),
  tingkat: z.coerce.number().int().min(1, "Tingkat minimal 1").max(6, "Tingkat maksimal 6"),
});

export const createSiswaSchema = z.object({
  namaPanggilan: z.string().trim().min(1, "Nama panggilan wajib diisi").max(60),
  pin: z.string().regex(/^\d{6}$/, "PIN harus terdiri dari 6 angka"),
  izinOrtu: z.boolean().optional().default(false),
});

export const updateSiswaSchema = z
  .object({
    namaPanggilan: z.string().trim().min(1, "Nama panggilan tidak boleh kosong").max(60).optional(),
    pin: z.string().regex(/^\d{6}$/, "PIN harus terdiri dari 6 angka").optional(),
    izinOrtu: z.boolean().optional(),
    bukaKunci: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.namaPanggilan !== undefined ||
      data.pin !== undefined ||
      data.izinOrtu !== undefined ||
      data.bukaKunci !== undefined,
    { message: "Minimal satu kolom harus dikirim untuk diperbarui." }
  );
