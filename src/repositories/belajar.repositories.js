import { JenisPermainan } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export const belajarRepository = {
  findAllKonten() {
    return prisma.kontenBelajar.findMany({
      where: { aktif: true },
      orderBy: [{ tipe: "asc" }, { urutan: "asc" }, { id: "asc" }],
      select: {
        id: true,
        kode: true,
        tipe: true,
        judul: true,
        subjudul: true,
        deskripsi: true,
        gambarUrl: true,
        metadata: true,
        urutan: true,
      },
    });
  },

  findLatihanPermainan() {
    return prisma.permainan.findFirst({
      where: { jenis: JenisPermainan.LATIHAN_BELAJAR, aktif: true },
      orderBy: { id: "asc" },
      select: {
        id: true,
        judul: true,
        jenis: true,
        _count: {
          select: {
            soal: { where: { aktif: true } },
          },
        },
      },
    });
  },
};
