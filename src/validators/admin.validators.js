import { JenisPermainan } from "@prisma/client";
import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID harus berupa angka positif"),
});

// Guru
export const createGuruSchema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(100),
  username: z.string().trim().min(3, "Username minimal 3 karakter").max(60),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(200),
});

export const updateGuruSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama tidak boleh kosong").max(100).optional(),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(200).optional(),
    aktif: z.boolean().optional(),
    bukaKunci: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.nama !== undefined ||
      data.password !== undefined ||
      data.aktif !== undefined ||
      data.bukaKunci !== undefined,
    { message: "Minimal satu kolom harus dikirim untuk diperbarui." }
  );

// Materi
export const listMateriQuerySchema = z.object({
  kawasanId: z.coerce.number().int().positive().optional(),
  kategoriId: z.coerce.number().int().positive().optional(),
  terverifikasi: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});

export const createMateriSchema = z.object({
  kawasanId: z.coerce.number().int().positive(),
  kategoriId: z.coerce.number().int().positive(),
  judul: z.string().trim().min(1, "Judul wajib diisi").max(150),
  isi: z.string().trim().min(1, "Isi materi wajib diisi"),
  gambarUrl: z.string().trim().max(500).nullable().optional(),
  sumber: z.string().trim().min(1, "Sumber wajib diisi").max(255),
  terverifikasi: z.boolean().optional().default(false),
});

export const updateMateriSchema = z
  .object({
    kawasanId: z.coerce.number().int().positive().optional(),
    kategoriId: z.coerce.number().int().positive().optional(),
    judul: z.string().trim().min(1).max(150).optional(),
    isi: z.string().trim().min(1).optional(),
    gambarUrl: z.string().trim().max(500).nullable().optional(),
    sumber: z.string().trim().min(1).max(255).optional(),
    terverifikasi: z.boolean().optional(),
    aktif: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu kolom harus dikirim untuk diperbarui.",
  });

// Permainan
export const listPermainanQuerySchema = z.object({
  jenis: z.nativeEnum(JenisPermainan).optional(),
  kawasanId: z.coerce.number().int().positive().optional(),
});

export const createPermainanSchema = z.object({
  judul: z.string().trim().min(1, "Judul permainan wajib diisi").max(150),
  jenis: z.nativeEnum(JenisPermainan),
  kawasanId: z.coerce.number().int().positive().nullable().optional(),
});

export const updatePermainanSchema = z
  .object({
    judul: z.string().trim().min(1).max(150).optional(),
    jenis: z.nativeEnum(JenisPermainan).optional(),
    kawasanId: z.coerce.number().int().positive().nullable().optional(),
    aktif: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu kolom harus dikirim untuk diperbarui.",
  });

// Soal
const opsiSchema = z.object({
  teks: z.string().trim().min(1, "Teks opsi wajib diisi").max(255),
  benar: z.boolean(),
  kawasanId: z.coerce.number().int().positive().nullable().optional(),
});

const opsiListSchema = z
  .array(opsiSchema)
  .min(2, "Minimal harus ada 2 opsi jawaban")
  .refine((list) => list.some((item) => item.benar), {
    message: "Minimal harus ada satu opsi jawaban yang benar",
  });

export const listSoalQuerySchema = z.object({
  permainanId: z.coerce.number().int().positive().optional(),
});

export const createSoalSchema = z.object({
  permainanId: z.coerce.number().int().positive(),
  pertanyaan: z.string().trim().min(1, "Pertanyaan wajib diisi"),
  gambarUrl: z.string().trim().max(500).nullable().optional(),
  penjelasan: z.string().trim().min(1, "Penjelasan wajib diisi"),
  urutan: z.coerce.number().int().min(0).optional().default(0),
  opsi: opsiListSchema,
});

export const updateSoalSchema = z
  .object({
    pertanyaan: z.string().trim().min(1).optional(),
    gambarUrl: z.string().trim().max(500).nullable().optional(),
    penjelasan: z.string().trim().min(1).optional(),
    urutan: z.coerce.number().int().min(0).optional(),
    aktif: z.boolean().optional(),
    opsi: opsiListSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Minimal satu kolom harus dikirim untuk diperbarui.",
  });
