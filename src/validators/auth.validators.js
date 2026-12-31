import { z } from "zod";

export const loginPenggunaSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi").max(100),
  password: z.string().min(1, "Kata sandi wajib diisi").max(200),
});

export const loginSiswaSchema = z.object({
  kodeKelas: z.string().trim().min(1, "Kode kelas wajib diisi").max(20),
  namaPanggilan: z.string().trim().min(1, "Nama panggilan wajib diisi").max(60),
  pin: z.string().regex(/^\d{6}$/, "PIN harus terdiri dari 6 angka"),
});
