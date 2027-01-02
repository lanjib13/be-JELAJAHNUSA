import { JenisPermainan } from "@prisma/client";
import { prisma } from "../config/prisma.js";

const PRIMARY_GAME_TYPES = [
  JenisPermainan.TEBAK_RUMAH_ADAT,
  JenisPermainan.COCOKKAN_MAKANAN,
  JenisPermainan.TEMUKAN_PULAU,
  JenisPermainan.TEBAK_PAKAIAN_ADAT,
  JenisPermainan.KUIS_NUSANTARA,
];

export const permainanRepository = {
  findAll(filters) {
    const hasExplicitFilter = Boolean(filters.jenis || filters.kawasanId);
    return prisma.permainan.findMany({
      where: {
        aktif: true,
        ...(filters.jenis
          ? { jenis: filters.jenis }
          : !hasExplicitFilter
            ? { jenis: { in: PRIMARY_GAME_TYPES } }
            : {}),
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
        petunjuk: true,
        tipeSoal: true,
        urutan: true,
        opsiJawaban: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            teks: true,
            petunjuk: true,
            kawasanId: true,
            kawasan: {
              select: { slug: true },
            },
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
