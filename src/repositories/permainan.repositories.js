import { prisma } from "../config/prisma.js";

export const permainanRepository = {
  findAll(filters) {
    return prisma.permainan.findMany({
      where: {
        aktif: true,
        ...(filters.jenis ? { jenis: filters.jenis } : {}),
        ...(filters.kawasanId ? { kawasanId: filters.kawasanId } : {}),
      },
      orderBy: { id: "asc" },
      select: {
        id: true,
        judul: true,
        jenis: true,
        kawasan: {
          select: {
            id: true,
            nama: true,
            slug: true,
          },
        },
        _count: {
          select: {
            soal: {
              where: { aktif: true },
            },
          },
        },
      },
    });
  },

  findPermainanById(id) {
    return prisma.permainan.findFirst({
      where: { id, aktif: true },
      select: {
        id: true,
        judul: true,
        jenis: true,
        kawasan: {
          select: {
            id: true,
            nama: true,
            slug: true,
          },
        },
      },
    });
  },

  findSoalWithoutAnswer(permainanId) {
    return prisma.soal.findMany({
      where: { permainanId, aktif: true },
      orderBy: [{ urutan: "asc" }, { id: "asc" }],
      select: {
        id: true,
        pertanyaan: true,
        gambarUrl: true,
        urutan: true,
        opsiJawaban: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            teks: true,
            kawasanId: true,
            // Sengaja tidak memilih kolom `benar` agar kunci jawaban tidak pernah bocor
          },
        },
      },
    });
  },

  findSoalWithOptions(soalId) {
    return prisma.soal.findFirst({
      where: { id: soalId, aktif: true, permainan: { aktif: true } },
      select: {
        id: true,
        penjelasan: true,
        opsiJawaban: {
          select: {
            id: true,
            benar: true,
          },
        },
      },
    });
  },
};
